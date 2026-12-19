'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, LogOut, ShieldAlert, AlertTriangle, Eye, EyeOff, MailCheck, ArrowLeft } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { sanitizeAdminRedirectPath } from '@/lib/cms/stage1Access';
import type { EditorialRole } from '@/lib/cms/roles';

export interface StaffViewerIdentity {
  id: string;
  email: string;
  full_name: string;
  role: EditorialRole;
}

export interface AccessDeniedState {
  code: string;
  status: number;
  message: string;
}

export function StaffSignInCard({
  redirectTo = '/admin/insights',
  reason = 'unauthenticated',
  onAuthorized,
  onAccessDenied,
}: {
  redirectTo?: string;
  reason?: 'unauthenticated' | 'expired';
  onAuthorized?: (staff: StaffViewerIdentity) => void;
  onAccessDenied?: (denied: AccessDeniedState) => void;
}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authView, setAuthView] = useState<'signin' | 'forgot' | 'check_email' | 'recovery'>('signin');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const sendingResetRef = React.useRef(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const safeRedirect = sanitizeAdminRedirectPath(redirectTo);

  useEffect(() => {
    try {
      const remembered = window.sessionStorage.getItem('strovyn-staff-email');
      if (remembered) setEmail(remembered);
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'forgot') {
        setAuthView('forgot');
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    try {
      if (value.trim()) {
        window.sessionStorage.setItem('strovyn-staff-email', value.trim());
      } else {
        window.sessionStorage.removeItem('strovyn-staff-email');
      }
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthView('recovery');
        setErrorMessage(null);
        setStatusMessage('Enter a strong new staff password (at least 12 characters).');
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  const handleSendPasswordReset = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (sendingResetRef.current || cooldownSeconds > 0) return;
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Enter a valid registered staff email address.');
      return;
    }
    sendingResetRef.current = true;
    setIsSendingReset(true);
    setErrorMessage(null);
    setStatusMessage(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch('/api/admin/staff/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmedEmail }),
        signal: controller.signal,
      });
      const json = (await res.json().catch(() => null)) as
        | { success: true; message?: string }
        | { success: false; error?: string }
        | null;

      if (!res.ok || !json || !json.success) {
        setErrorMessage(
          res.status === 429
            ? 'Too many password reset requests. Please wait a few minutes before trying again.'
            : (json && !json.success && json.error) ||
              'Unable to process reset request right now. Try again shortly.'
        );
        return;
      }

      setCooldownSeconds(45);
      setStatusMessage(
        json.message ||
          'If an account exists for that email address, a password reset link has been sent.'
      );
      setAuthView('check_email');
    } catch (err) {
      setErrorMessage(
        err instanceof DOMException && err.name === 'AbortError'
          ? 'The email provider timed out. Please try again shortly.'
          : 'Unable to reach authentication service. Try again shortly.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      sendingResetRef.current = false;
      setIsSendingReset(false);
    }
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 12) {
      setErrorMessage('Administrator password must be at least 12 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Password confirmation does not match.');
      return;
    }
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setErrorMessage(error.message || 'Could not update administrator password.');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      setAuthView('signin');
      setStatusMessage('Password updated. Entering Strovyn Staff Workspace...');
      router.push(safeRedirect);
      router.refresh();
    } catch {
      setErrorMessage('Unable to update password right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Enter your registered editorial email address and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setStatusMessage('Signing in to Strovyn Staff Portal...');

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12_000);

    try {
      const supabase = createClient();
      const signInPromise = supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });
      const { data, error } = await Promise.race([
        signInPromise,
        new Promise<never>((_, reject) => {
          window.setTimeout(() => reject(new Error('AUTH_TIMEOUT')), 12_000);
        }),
      ]);

      if (error || !data?.user) {
        setStatusMessage(null);
        const msg = (error?.message || '').toLowerCase();
        setErrorMessage(
          msg.includes('rate') || msg.includes('limit') || error?.status === 429
            ? 'Too many attempts; retry later.'
            : 'Incorrect email or password.'
        );
        return;
      }

      setStatusMessage('Verifying staff permissions...');
      const sessionRes = await fetch('/api/admin/insights/session', {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });
      const sessionJson = (await sessionRes.json().catch(() => null)) as
        | { success: true; staff: StaffViewerIdentity }
        | { success: false; code?: string; error?: string }
        | null;

      if (sessionRes.ok && sessionJson && sessionJson.success) {
        setPassword('');
        setStatusMessage('Opening Staff Workspace...');
        if (onAuthorized) {
          onAuthorized(sessionJson.staff);
        }
        window.location.assign(safeRedirect);
        return;
      }

      if (sessionRes.status === 403 || sessionRes.status === 503) {
        setStatusMessage(null);
        const deniedPayload: AccessDeniedState = {
          code:
            (sessionJson && !sessionJson.success && sessionJson.code) ||
            (sessionRes.status === 503 ? 'CMS_NOT_CONFIGURED' : 'FORBIDDEN'),
          status: sessionRes.status,
          message:
            (sessionJson && !sessionJson.success && sessionJson.error) ||
            'Editorial staff authorization is unavailable for this account.',
        };
        if (onAccessDenied) {
          onAccessDenied(deniedPayload);
        }
        router.refresh();
        return;
      }

      setStatusMessage(null);
      setErrorMessage(
        (sessionJson && !sessionJson.success && sessionJson.error) ||
          'Authentication session could not be established.'
      );
    } catch (err) {
      setStatusMessage(null);
      setErrorMessage(
        (err instanceof Error && err.message === 'AUTH_TIMEOUT') ||
          (err instanceof DOMException && err.name === 'AbortError')
          ? 'Sign-in timed out after 12 seconds. Please check your connection and try again.'
          : 'Unable to reach authentication service. Try again shortly.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-ivory dark:bg-[#141513] text-charcoal dark:text-[#F4F1EA] pt-28 pb-24 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white dark:bg-[#20211F] border border-warm-grey/60 dark:border-white/15 p-8 sm:p-10 shadow-sm">
        <div className="border-b border-warm-grey/40 dark:border-white/15 pb-6 mb-6">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-bronze dark:text-[#C9B28F] mb-3">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Strovyn Staff Portal</span>
          </div>
          <h1 className="type-section-title text-3xl text-charcoal dark:text-[#F4F1EA]">
            {authView === 'forgot'
              ? 'Forgot Password'
              : authView === 'check_email'
                ? 'Check Your Email'
                : authView === 'recovery'
                  ? 'Reset Password'
                  : 'Staff Sign In'}
          </h1>
          <p className="font-sans text-sm text-charcoal/75 dark:text-[#D5D1C8] mt-2 leading-relaxed">
            {authView === 'forgot'
              ? 'Enter your registered email address and we will send a secure password reset link.'
              : authView === 'check_email'
                ? 'Follow the secure link in your inbox to choose a new password.'
                : 'Restricted workspace for invited Strovyn editors, publishers, and administrators.'}
          </p>
        </div>

        {reason === 'expired' && authView === 'signin' && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 border border-bronze/50 bg-ivory-light dark:bg-[#1A1B19] px-4 py-3 text-xs font-sans text-charcoal dark:text-[#F4F1EA] flex items-start gap-2.5"
          >
            <AlertTriangle className="w-4 h-4 text-bronze dark:text-[#C9B28F] flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>Your session expired. Sign in again to resume working in the CMS.</span>
          </div>
        )}

        {statusMessage && authView !== 'check_email' && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 border border-bronze/50 bg-ivory-light dark:bg-[#1A1B19] px-4 py-3 text-xs font-sans text-charcoal dark:text-[#F4F1EA]"
          >
            {statusMessage}
          </div>
        )}

        {authView === 'check_email' ? (
          <div className="space-y-5">
            <div className="border border-bronze/50 bg-ivory-light dark:bg-[#1A1B19] p-4 flex items-start gap-3">
              <MailCheck className="w-5 h-5 text-bronze dark:text-[#C9B28F] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1.5 text-xs font-sans text-charcoal dark:text-[#F4F1EA] leading-relaxed">
                <p>
                  {statusMessage ||
                    'If an account exists for that email address, a password reset link has been sent.'}
                </p>
                <p className="text-charcoal/70 dark:text-[#B8B5AE]">
                  If you do not see the email within a few minutes, check your spam or junk folder.
                </p>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
                className="border border-brand-red/40 bg-brand-red/5 dark:bg-[#2A1818] px-3.5 py-2.5 text-xs font-sans text-brand-red-dark dark:text-[#FCA5A5]"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={() => handleSendPasswordReset()}
              disabled={isSendingReset || cooldownSeconds > 0}
              className="w-full py-3 px-5 border border-charcoal dark:border-[#B8B5AE] text-charcoal dark:text-[#F4F1EA] hover:bg-charcoal hover:text-ivory dark:hover:bg-[#A78B65] dark:hover:text-[#20211F] transition-colors font-mono text-xs uppercase tracking-[0.2em] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSendingReset
                ? 'Sending...'
                : cooldownSeconds > 0
                  ? `Resend Available in ${cooldownSeconds}s`
                  : 'Resend Reset Link'}
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthView('signin');
                setErrorMessage(null);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-mono uppercase tracking-wider text-charcoal/80 dark:text-[#D5D1C8] hover:text-bronze cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Sign In</span>
            </button>
          </div>
        ) : authView === 'forgot' ? (
          <form onSubmit={handleSendPasswordReset} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="cms-forgot-email"
                className="block font-mono text-[11px] uppercase tracking-[0.16em] text-charcoal/85 dark:text-[#E8E4DC] mb-2"
              >
                Registered Staff Email
              </label>
              <input
                id="cms-forgot-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder="name@strovyn.com"
                className="w-full bg-ivory-light dark:bg-[#1E1F1D] border border-warm-grey dark:border-white/25 px-3.5 py-2.5 text-sm font-sans text-charcoal dark:text-[#F4F1EA] placeholder:text-charcoal/50 dark:placeholder:text-[#A8A59E] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-bronze focus:border-charcoal"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
                className="border border-brand-red/40 bg-brand-red/5 dark:bg-[#2A1818] px-3.5 py-2.5 text-xs font-sans text-brand-red-dark dark:text-[#FCA5A5]"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSendingReset}
              className="w-full py-3 px-5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-[0.2em] cursor-pointer disabled:opacity-50"
            >
              {isSendingReset ? 'Sending Reset Link...' : 'Send Reset Link'}
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthView('signin');
                setErrorMessage(null);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2 text-xs font-mono uppercase tracking-wider text-charcoal/80 dark:text-[#D5D1C8] hover:text-bronze cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Sign In</span>
            </button>
          </form>
        ) : authView === 'recovery' ? (
          <form onSubmit={handleRecoverySubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="cms-staff-new-password"
                className="block font-mono text-[11px] uppercase tracking-[0.16em] text-charcoal/85 mb-2"
              >
                New Strong Password (Min 12 chars)
              </label>
              <input
                id="cms-staff-new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={12}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter strong password"
                className="w-full bg-ivory-light border border-warm-grey px-3.5 py-2.5 text-sm font-sans text-charcoal focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-bronze focus:border-charcoal"
              />
            </div>
            <div>
              <label
                htmlFor="cms-staff-confirm-password"
                className="block font-mono text-[11px] uppercase tracking-[0.16em] text-charcoal/85 mb-2"
              >
                Confirm New Password
              </label>
              <input
                id="cms-staff-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={12}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm strong password"
                className="w-full bg-ivory-light border border-warm-grey px-3.5 py-2.5 text-sm font-sans text-charcoal focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-bronze focus:border-charcoal"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                aria-live="assertive"
                className="border border-brand-red/30 bg-brand-red/5 px-3.5 py-2.5 text-xs font-sans text-brand-red-dark"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-[0.2em] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
            >
              {isSubmitting ? 'Saving Password...' : 'Set Administrator Password'}
            </button>
          </form>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="cms-staff-email"
              className="block font-mono text-[11px] uppercase tracking-[0.16em] text-charcoal/85 mb-2"
            >
              Staff Email
            </label>
            <input
              id="cms-staff-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => handleEmailChange(e.target.value)}
              placeholder="name@strovyn.com"
              className="w-full bg-ivory-light dark:bg-[#1E1F1D] border border-warm-grey dark:border-white/25 px-3.5 py-2.5 text-sm font-sans text-charcoal dark:text-[#F4F1EA] placeholder:text-charcoal/50 dark:placeholder:text-[#A8A59E] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-bronze focus:border-charcoal"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="cms-staff-password"
                className="block font-mono text-[11px] uppercase tracking-[0.16em] text-charcoal/85 dark:text-[#E8E4DC]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setStatusMessage(null);
                  setAuthView('forgot');
                }}
                className="font-mono text-[10px] uppercase tracking-wider text-bronze dark:text-[#C9B28F] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <input
                id="cms-staff-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter staff password"
                className="w-full bg-ivory-light dark:bg-[#1E1F1D] border border-warm-grey dark:border-white/25 pl-3.5 pr-11 py-2.5 text-sm font-sans text-charcoal dark:text-[#F4F1EA] placeholder:text-charcoal/50 dark:placeholder:text-[#A8A59E] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-bronze focus:border-charcoal"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 px-3 flex items-center justify-center text-charcoal/70 dark:text-[#C9B28F] hover:text-charcoal dark:hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-bronze"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              aria-live="assertive"
              className="border border-brand-red/40 dark:border-[#C41E1E]/60 bg-brand-red/5 dark:bg-[#2A1818] px-3.5 py-2.5 text-xs font-sans text-brand-red-dark dark:text-[#FCA5A5]"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-[0.2em] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
        )}

        <div className="mt-7 pt-5 border-t border-warm-grey/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <Link
            href="/admin/activate"
            className="font-mono text-[11px] uppercase tracking-wider text-bronze dark:text-[#C9B28F] hover:underline underline-offset-4"
          >
            Activate Invitation
          </Link>
          <Link
            href="/insights"
            className="font-mono text-[11px] uppercase tracking-wider text-charcoal/80 hover:text-bronze underline underline-offset-4"
          >
            Public Journal
          </Link>
        </div>
      </div>
    </main>
  );
}

export function StaffAccessDeniedCard({
  code,
  status,
  message,
  onSignedOut,
}: {
  code: string;
  status: number;
  message: string;
  onSignedOut?: () => void;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const isServiceError = status === 503 || code === 'CMS_NOT_CONFIGURED' || code === 'AUTH_SERVICE_UNAVAILABLE';
  const isInactive = code === 'STAFF_INACTIVE';
  const isUnregistered = code === 'STAFF_NOT_REGISTERED';

  const heading = isServiceError
    ? 'Editorial Service Unavailable'
    : isInactive
      ? 'Staff Account Deactivated'
      : isUnregistered
        ? 'No Editorial Staff Access'
        : 'Editorial Access Denied';

  const detail = isServiceError
    ? message
    : isInactive
      ? 'Your staff account has been deactivated in Strovyn editorial governance. Contact an administrator to restore access.'
      : isUnregistered
        ? 'You are signed in to an authentication account that is not enrolled in staff_users. Authentication alone does not grant editorial workspace privileges.'
        : message;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut().catch(() => {});
      await fetch('/api/admin/insights/session', { method: 'DELETE' }).catch(() => {});
      if (onSignedOut) {
        onSignedOut();
      }
      router.replace('/admin/insights');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-ivory text-charcoal pt-28 pb-24 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-lg bg-white border border-warm-grey/60 p-8 sm:p-10 shadow-sm">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-brand-red-dark mb-3">
          <ShieldAlert className="w-4 h-4" aria-hidden="true" />
          <span>{code || `HTTP ${status}`}</span>
        </div>
        <h1 className="type-section-title text-3xl text-charcoal mb-3">{heading}</h1>
        <p className="font-sans text-sm text-charcoal/80 leading-relaxed mb-7">{detail}</p>

        <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-warm-grey/40">
          {!isServiceError && (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-[0.16em] cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{signingOut ? 'Signing Out...' : 'Sign Out & Switch Account'}</span>
            </button>
          )}
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2.5 border border-warm-grey text-charcoal hover:border-charcoal font-mono text-xs uppercase tracking-[0.16em] transition-colors"
          >
            Return to Site
          </Link>
        </div>
      </div>
    </main>
  );
}
