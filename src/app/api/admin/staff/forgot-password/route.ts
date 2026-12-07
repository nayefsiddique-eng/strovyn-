import { NextResponse } from 'next/server';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
  assertSameOriginCsrf,
  EditorialHttpError,
  enforceCmsRateLimit,
  mapCmsErrorToResponse,
} from '@/lib/cms/http';
import { resolveTrustedInvitationOrigin } from '@/lib/cms/staffManagementService';
import { checkRateLimit } from '@/lib/security/rateLimiter';
import { readJsonBodyWithLimit } from '@/lib/security/requestLimits';

const PRIVATE_NO_STORE = {
  'Cache-Control': 'private, no-store, no-cache, must-revalidate, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
} as const;

const ForgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(254),
});

const NEUTRAL_MESSAGE =
  'If an account exists for that email address, a password reset link has been sent.';

export async function POST(req: Request) {
  try {
    assertSameOriginCsrf(req);
    await enforceCmsRateLimit(req, 'staff_forgot_password_ip', 5, 300_000);

    const bodyResult = await readJsonBodyWithLimit(req, 4096);
    if (!bodyResult.ok) {
      throw new EditorialHttpError(
        bodyResult.status === 413 ? 413 : 400,
        bodyResult.status === 413 ? 'PAYLOAD_TOO_LARGE' : 'BAD_REQUEST',
        bodyResult.error ?? 'Invalid request body.'
      );
    }

    const parsed = ForgotPasswordSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      throw new EditorialHttpError(400, 'BAD_REQUEST', 'Enter a valid email address.');
    }

    const normalizedEmail = parsed.data.email.toLowerCase();
    const emailLimit = await checkRateLimit(`staff_forgot_pw_${normalizedEmail}`, 3, 300_000);
    if (!emailLimit.allowed) {
      throw new EditorialHttpError(
        429,
        'RATE_LIMITED',
        'Too many password reset requests. Please wait a few minutes before trying again.'
      );
    }

    const origin = resolveTrustedInvitationOrigin(req.url);
    const redirectTo = `${origin.replace(/\/$/, '')}/admin/activate`;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new EditorialHttpError(
        503,
        'INTERNAL_ERROR',
        'Authentication service is not configured.'
      );
    }

    const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo,
    });

    if (error) {
      if (error.status === 429 || /rate|limit/i.test(error.message || '')) {
        throw new EditorialHttpError(
          429,
          'RATE_LIMITED',
          'Too many password reset requests. Please wait a few minutes before trying again.'
        );
      }
      if (/fetch failed|timeout|network|smtp/i.test(error.message || '')) {
        console.warn('[STROVYN Auth] Reset email provider delay/error:', error.status || 'network');
        throw new EditorialHttpError(
          504,
          'INTERNAL_ERROR',
          'The email provider took too long to respond. Please try again in a moment.'
        );
      }
    }

    // Always return a neutral response so account existence is never exposed.
    return NextResponse.json(
      { success: true, message: NEUTRAL_MESSAGE },
      { headers: PRIVATE_NO_STORE }
    );
  } catch (err) {
    return mapCmsErrorToResponse(err);
  }
}
