import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { detectMagicType } from '@/lib/security/fileValidation';
import { getLocalLogosDir } from '@/lib/cms/featuredCompaniesService';

type RouteContext = { params: Promise<{ filename: string }> };

const SAFE_LOCAL_LOGO_REGEX = /^[a-f0-9-]+-\d+-[a-f0-9]{32}\.(png|webp)$/i;

export async function GET(_req: Request, context: RouteContext) {
  const { filename } = await context.params;
  if (!filename || !SAFE_LOCAL_LOGO_REGEX.test(filename)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const logosDir = getLocalLogosDir();
  const resolved = path.resolve(logosDir, filename);
  if (!resolved.startsWith(path.resolve(logosDir) + path.sep) || !fs.existsSync(resolved)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const buf = fs.readFileSync(resolved);
  const detected = detectMagicType(buf);
  if (detected !== 'image/png' && detected !== 'image/webp') {
    return NextResponse.json({ error: 'Invalid asset' }, { status: 400 });
  }

  return new NextResponse(buf, {
    status: 200,
    headers: {
      'Content-Type': detected,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=60, must-revalidate',
    },
  });
}
