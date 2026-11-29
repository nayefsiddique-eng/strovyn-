/**
 * Client-safe design-preview flag and copy.
 * Safe to import in 'use client' components without pulling in next/server.
 */
export const IS_CLIENT_DESIGN_PREVIEW =
  process.env.NEXT_PUBLIC_DESIGN_PREVIEW === 'true';

export const DESIGN_PREVIEW_FORM_NOTICE =
  'Design preview — submissions are disabled.';
