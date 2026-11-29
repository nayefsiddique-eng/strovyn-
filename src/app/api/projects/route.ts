import { connection, NextResponse } from 'next/server';
import { IS_DESIGN_PREVIEW } from '@/lib/preview';
import {
  getProjectsWithOverrides,
  getProjectsWithOverridesAsync,
} from '@/lib/projectPhotos';

export async function GET() {
  if (IS_DESIGN_PREVIEW) {
    return NextResponse.json(
      { success: true, projects: getProjectsWithOverrides(), preview: true },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }
  await connection();
  const projects = await getProjectsWithOverridesAsync();
  return NextResponse.json(
    { success: true, projects },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
