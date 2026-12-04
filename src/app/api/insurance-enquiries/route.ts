import { NextResponse } from 'next/server';

const PRIVATE_NO_STORE = {
  'Cache-Control': 'private, no-store, no-cache, must-revalidate, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
} as const;

function goneResponse() {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'ENDPOINT_DISABLED',
        message: 'Public insurance enquiries are not accepted on this website.',
      },
    },
    { status: 410, headers: PRIVATE_NO_STORE }
  );
}

export async function GET() {
  return goneResponse();
}

export async function POST() {
  return goneResponse();
}
