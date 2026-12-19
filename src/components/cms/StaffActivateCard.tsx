'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

type ActivationErrorKind = 'expired' | 'used_or_invalid' | null;

// Deduplicate token exchanges across React Strict Mode double-mounts
const inFlightUrlExchanges = new Map<string, Promise<string | null>>();

const AUTH_TIMEOUT_MS = 12_000;

function withAuthTimeout<T>(promise: Promise<T>, label: string, ms = AUTH_TIMEOUT_MS): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s. Please retry or request a new link.`));
    }, ms);
    promise.then(
      (val) => {
        window.clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function classifyAuthUrlError(rawCode: string, rawDesc: string): {
  kind: ActivationErrorKind;
  message: string;
} {
  const combined = `${rawCode} ${rawDesc}`.toLowerCase();
  if (combined.includes('expired') || combined.includes('otp_expired')) {
    return {
      kind: 'expired',
      message:
        'This invitation or recovery link has expired. Ask a Strovyn administrator to resend your invitation or request a new password reset.',
    };
  }
  return {
    kind: 'used_or_invalid',
    message:
      'This invitation or recovery link is invalid or has already been used. If you already activated your account, sign in at /admin.',
  };
}

export function StaffActivateCard() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [flowMode, setFlowMode] = useState<'invite' | 'recovery'>('invite');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completedKind, setCompletedKind] = useState<'invite' | 'recovery' | null>(null);
  const [activatedRole, setActivatedRole] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<ActivationErrorKind>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const hasMinLen = password.length >= 12;
  const hasMixedCase = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumOrSymbol = /[\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>/?]/.test(password);
  const isStrongPassword = hasMinLen && hasMixedCase && hasNumOrSymbol;

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        setFlowMode('recovery');
      }
      if (
        session?.user?.email &&
        (event === 'SIGNED_IN' ||
          event === 'PASSWORD_RECOVERY' ||
          event === 'INITIAL_SESSION' ||
          event === 'TOKEN_REFRESHED' ||
          event === 'USER_UPDATED')
      ) {
        setUserEmail(session.user.email);
        setErrorMessage(null);
        setErrorKind(null);
        setCheckingSession(false);
      }
    });

    async function inspectInviteSession() {
      try {
        const url = new URL(window.location.href);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

        const urlErrorCode =
          hashParams.get('error_code') ||
          url.searchParams.get('error_code') ||
          hashParams.get('error') ||
          url.searchParams.get('error') ||
          '';
        const urlErrorDesc =
          hashParams.get('error_description') ||
          url.searchParams.get('error_description') ||
          '';

        if (urlErrorCode || urlErrorDesc) {
          if (active) {
            const classified = classifyAuthUrlError(urlErrorCode, urlErrorDesc);
            setErrorKind(classified.kind);
            setErrorMessage(classified.message);
            setCheckingSession(false);
          }
          return;
        }

        const code = url.searchParams.get('code');
        const tokenHash = url.searchParams.get('token_hash');
        const otpType = (url.searchParams.get('type') || hashParams.get('type') || 'invite') as EmailOtpType;
        if (otpType === 'recovery' && active) {
          setFlowMode('recovery');
        }
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        const exchangeKey = code
          ? `code:${code}`
          : tokenHash
            ? `otp:${tokenHash}:${otpType}`
            : accessToken && refreshToken
              ? `hash:${accessToken.slice(0, 24)}`
              : '';

        let resolvedEmail: string | null = null;
        if (exchangeKey) {
          let pending = inFlightUrlExchanges.get(exchangeKey);
          if (!pending) {
            pending = (async (): Promise<string | null> => {
              const pre = await withAuthTimeout(
                supabase.auth.getSession(),
                'Session lookup',
                8_000
              ).catch(() => null);
              if (pre?.data.session?.user?.email) {
                return pre.data.session.user.email;
              }
              if (code) {
                const ex = await withAuthTimeout(
                  supabase.auth.exchangeCodeForSession(code),
                  'Invitation code exchange'
                ).catch(() => null);
                return ex?.data?.user?.email ?? ex?.data?.session?.user?.email ?? null;
              }
              if (tokenHash) {
                const vo = await withAuthTimeout(
                  supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType }),
                  'Token verification'
                ).catch(() => null);
                return vo?.data?.user?.email ?? vo?.data?.session?.user?.email ?? null;
              }
              if (accessToken && refreshToken) {
                const ss = await withAuthTimeout(
                  supabase.auth.setSession({
                    access_token: accessToken,
                    refresh_token: refreshToken,
                  }),
                  'Session initialisation'
                ).catch(() => null);
                return ss?.data?.user?.email ?? ss?.data?.session?.user?.email ?? null;
              }
              return null;
            })();
            inFlightUrlExchanges.set(exchangeKey, pending);
          }

          resolvedEmail = await pending;
        }

        // Fallback to local session / getUser only if exchange did not already return email
        if (!resolvedEmail) {
          const sessRes = await withAuthTimeout(
            supabase.auth.getSession(),
            'Session check',
            8_000
          ).catch(() => null);
          resolvedEmail = sessRes?.data?.session?.user?.email ?? null;
        }
        if (!resolvedEmail) {
          const userRes = await withAuthTimeout(
            supabase.auth.getUser(),
            'User verification',
            8_000
          ).catch(() => null);
          resolvedEmail = userRes?.data?.user?.email ?? null;
        }

        // Scrub sensitive URL tokens only after session initialization completes
        if (resolvedEmail && (code || tokenHash || accessToken)) {
          try {
            window.history.replaceState(null, '', '/admin/activate');
          } catch {
            // Non-fatal in restricted browser contexts
          }
        }

        if (active) {
          if (resolvedEmail) {
            setUserEmail(resolvedEmail);
            setErrorMessage(null);
            setErrorKind(null);
          } else if (exchangeKey) {
            setErrorKind('used_or_invalid');
            setErrorMessage(
              'This invitation or recovery link is invalid, expired, or has already been used.'
            );
          }
          setCheckingSession(false);
        }
      } catch {
        if (active) {
          setCheckingSession(false);
        }
      }
    }

    inspectInviteSession();
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setErrorMessage(null);
    setStatusMessage(null);

    if (!isStrongPassword) {
      setErrorMessage(
        'Use at least 12 characters including uppercase, lowercase, and a number or symbol.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Password confirmation does not match.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    setStatusMessage('Updating your password...');
    const controller = new AbortController();
    const fetchTimeout = window.setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);
    try {
      const supabase = createClient();
      const { error: pwErr } = await withAuthTimeout(
        supabase.auth.updateUser({ password }),
        'Password update'
      );
      if (pwErr) {
        setStatusMessage(null);
        setErrorMessage(pwErr.message || 'Unable to update password for this link.');
        return;
      }

      if (flowMode === 'recovery') {
        setStatusMessage('Finalising password recovery...');
        await fetch('/api/admin/staff/password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
        }).catch(() => {});

        setPassword('');
        setConfirmPassword('');
        setCompletedKind('recovery');
        setStatusMessage('Your password has been reset successfully.');
        return;
      }

      setStatusMessage('Activating your staff permissions...');
      const res = await fetch('/api/admin/staff/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      });
      const json = (await res.json().catch(() => null)) as
        | { success: true; staff: { role: string } }
        | { success: false; error?: string }
        | null;

      if (!res.ok || !json || !json.success) {
        await supabase.auth.signOut().catch(() => {});
        setStatusMessage(null);
        setErrorMessage(
          (json && !json.success && json.error) ||
            'Account activation was denied. Contact your Strovyn administrator.'
        );
        return;
      }

      setPassword('');
      setConfirmPassword('');
      setActivatedRole(json.staff.role);
      setCompletedKind('invite');
      setStatusMessage(
        `Your staff account is now active (${json.staff.role}).`
      );
    } catch (err) {
      setStatusMessage(null);
      setErrorMessage(
        err instanceof DOMException && err.name === 'AbortError'
          ? 'Activation request timed out. Please try again.'
          : err instanceof Error && err.message
            ? err.message
            : 'Unable to complete your request right now.'
      );
    } finally {
      window.clearTimeout(fetchTimeout);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <main className="w-full min-h-screen bg-ivory dark:bg-[#141513] text-charcoal dark:text-[#F4F1EA] pt-28 pb-24 px-4 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-md bg-white dark:bg-[#20211F] border border-warm-grey/60 dark:border-white/15 p-8 sm:p-10 shadow-sm">
        <div className="border-b border-warm-grey/40 dark:border-white/15 pb-6 mb-6">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-bronze dark:text-[#C9B28F] mb-3">
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{flowMode === 'recovery' ? 'Strovyn Account Security' : 'Strovyn Staff Onboarding'}</span>
          </div>
          <h1 className="type-section-title text-3xl text-charcoal dark:text-[#F4F1EA]">
            {completedKind === 'recovery'
              ? 'Password Reset Successful'
              : completedKind === 'invite'
                ? 'Activation Successful'
                : flowMode === 'recovery'
                  ? 'Reset Your Password'
                  : 'Activate Your Account'}
          </h1>
          <p className="font-sans text-sm text-charcoal/85 dark:text-[#D5D1C8] mt-2 leading-relaxed">
            {completedKind
              ? 'Your credentials are updated and your STROVYN staff account is ready.'
              : flowMode === 'recovery'
                ? 'Choose a strong new password for your STROVYN staff account.'
                : 'Set your personal password to activate your STROVYN staff account.'}
          </p>
        </div>

        {checkingSession ? (
          <p className="font-mono text-xs uppercase tracking-widest text-charcoal/80 dark:text-[#D5D1C8] py-6">
            {flowMode === 'recovery' ? 'Verifying recovery link...' : 'Verifying invitation session...'}
          </p>
        ) : completedKind ? (
          <div className="space-y-5">
            <div className="border border-bronze/50 bg-ivory-light dark:bg-[#1A1B19] p-4 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-bronze dark:text-[#C9B28F] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 text-xs font-sans text-charcoal dark:text-[#F4F1EA] leading-relaxed">
                <p>{statusMessage}</p>
                {activatedRole && (
                  <p className="font-mono text-[11px] uppercase tracking-wider text-bronze dark:text-[#C9B28F]">
                    Assigned Role: {activatedRole}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                router.push('/admin');
                router.refresh();
              }}
              className="w-full py-3 px-5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-[0.2em] cursor-pointer"
            >
              Continue to Staff Workspace
            </button>
          </div>
        ) : !userEmail ? (
          <div className="space-y-5">
            {errorMessage && (
              <div
                role="alert"
                data-error-kind={errorKind || undefined}
                className="border border-brand-red/40 dark:border-[#C41E1E]/60 bg-brand-red/5 dark:bg-[#2A1818] px-3.5 py-2.5 text-xs font-sans text-brand-red-dark dark:text-[#FCA5A5] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}
            <div className="border border-warm-grey/60 dark:border-white/20 bg-ivory-light dark:bg-[#1E1F1D] p-4 text-xs font-sans text-charcoal dark:text-[#F4F1EA] leading-relaxed">
              No active verification session was detected. Open the secure link from your email
              inbox, request a new password reset link, or return to Staff Sign In.
            </div>
            <div className="space-y-3">
              <Link
                href="/admin?view=forgot"
                className="block w-full text-center py-3 px-5 border border-charcoal dark:border-[#B8B5AE] text-charcoal dark:text-[#F4F1EA] hover:bg-charcoal hover:text-ivory dark:hover:bg-[#A78B65] dark:hover:text-[#20211F] transition-colors font-mono text-xs uppercase tracking-[0.2em]"
              >
                Request New Reset Link
              </Link>
              <Link
                href="/admin"
                className="block w-full text-center py-3 px-5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-[0.2em]"
              >
                Return to Staff Sign In
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleActivate} className="space-y-5" noValidate>
            <div className="border border-warm-grey/60 dark:border-white/20 bg-ivory-light dark:bg-[#1E1F1D] px-3.5 py-2.5 flex items-center gap-2 text-xs font-sans text-charcoal dark:text-[#F4F1EA]">
              <ShieldCheck className="w-4 h-4 text-bronze dark:text-[#C9B28F] shrink-0" aria-hidden="true" />
              <span className="truncate">
                Verified {flowMode === 'recovery' ? 'account' : 'invitation'} for{' '}
                <strong className="font-semibold text-charcoal dark:text-white">{userEmail}</strong>
              </span>
            </div>

            <div>
              <label
                htmlFor="activate-password"
                className="block font-mono text-[11px] uppercase tracking-[0.16em] text-charcoal dark:text-[#E8E4DC] mb-2"
              >
                {flowMode === 'recovery' ? 'New Password' : 'Create Initial Password'}
              </label>
              <div className="relative">
                <input
                  id="activate-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 12 characters"
                  className="w-full bg-ivory-light dark:bg-[#1E1F1D] border border-warm-grey dark:border-white/25 pl-3.5 pr-11 py-2.5 text-sm font-sans text-charcoal dark:text-[#F4F1EA] placeholder:text-charcoal/55 dark:placeholder:text-[#A8A59E] focus-visible:outline-2 focus-visible:outline-bronze"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center justify-center text-charcoal/70 dark:text-[#C9B28F] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <ul className="mt-2 space-y-1 text-[11px] font-sans text-charcoal/75 dark:text-[#B8B5AE]">
                <li className={hasMinLen ? 'text-bronze dark:text-[#C9B28F] font-medium' : ''}>
                  {hasMinLen ? '✓' : '•'} At least 12 characters
                </li>
                <li className={hasMixedCase ? 'text-bronze dark:text-[#C9B28F] font-medium' : ''}>
                  {hasMixedCase ? '✓' : '•'} Uppercase and lowercase letters
                </li>
                <li className={hasNumOrSymbol ? 'text-bronze dark:text-[#C9B28F] font-medium' : ''}>
                  {hasNumOrSymbol ? '✓' : '•'} At least one number or symbol
                </li>
              </ul>
            </div>

            <div>
              <label
                htmlFor="activate-confirm"
                className="block font-mono text-[11px] uppercase tracking-[0.16em] text-charcoal dark:text-[#E8E4DC] mb-2"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="activate-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={12}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full bg-ivory-light dark:bg-[#1E1F1D] border border-warm-grey dark:border-white/25 pl-3.5 pr-11 py-2.5 text-sm font-sans text-charcoal dark:text-[#F4F1EA] placeholder:text-charcoal/55 dark:placeholder:text-[#A8A59E] focus-visible:outline-2 focus-visible:outline-bronze"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center justify-center text-charcoal/70 dark:text-[#C9B28F] cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                data-error-kind={errorKind || undefined}
                className="border border-brand-red/40 dark:border-[#C41E1E]/60 bg-brand-red/5 dark:bg-[#2A1818] px-3.5 py-2.5 text-xs font-sans text-brand-red-dark dark:text-[#FCA5A5] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 bg-charcoal text-ivory hover:bg-bronze transition-colors font-mono text-xs uppercase tracking-[0.2em] cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? flowMode === 'recovery'
                  ? 'Updating Password...'
                  : 'Activating Account...'
                : flowMode === 'recovery'
                  ? 'Update Password'
                  : 'Activate Account & Enter CMS'}
            </button>
          </form>
        )}

        <div className="mt-7 pt-5 border-t border-warm-grey/40 flex items-center justify-between text-xs">
          <Link
            href="/admin"
            className="font-mono text-[11px] uppercase tracking-wider text-charcoal/80 hover:text-bronze underline underline-offset-4"
          >
            Staff Sign In
          </Link>
          <Link
            href="/"
            className="font-mono text-[11px] uppercase tracking-wider text-charcoal/80 hover:text-bronze underline underline-offset-4"
          >
            Public Site
          </Link>
        </div>
      </div>
    </main>
  );
}
