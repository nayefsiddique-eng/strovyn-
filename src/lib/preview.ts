/**
 * src/lib/preview.ts
 *
 * Design-preview mode guard for STROVYN.
 *
 * When STROVYN_DESIGN_PREVIEW=true (server-side env), all backend integrations
 * are disabled: no Supabase reads/writes, no Gemini, no Resend, no uploads.
 * API routes return a 503 "preview mode" response.
 * Client components detect NEXT_PUBLIC_DESIGN_PREVIEW=true to show preview labels.
 *
 * Production and staging sites leave both variables unset (falsy) → no effect.
 */

import { NextResponse } from 'next/server';

/** True only on the design-preview Netlify site (STROVYN_DESIGN_PREVIEW=true). */
export const IS_DESIGN_PREVIEW =
  process.env.STROVYN_DESIGN_PREVIEW === 'true' ||
  process.env.NEXT_PUBLIC_DESIGN_PREVIEW === 'true';

const PREVIEW_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
} as const;

/**
 * Returns a JSON 503 response indicating this route is disabled in preview mode.
 * Call at the top of any API route handler.
 */
export function previewModeResponse(routeLabel = 'This endpoint') {
  return NextResponse.json(
    {
      success: false,
      preview: true,
      error: `${routeLabel} is disabled in design-preview mode. No data was sent or stored.`,
    },
    { status: 503, headers: PREVIEW_HEADERS }
  );
}

/**
 * Returns the response if in preview mode, or null if not.
 * Usage: const r = previewGuard('Quote submission'); if (r) return r;
 */
export function previewGuard(routeLabel?: string): NextResponse | null {
  if (IS_DESIGN_PREVIEW) return previewModeResponse(routeLabel);
  return null;
}
