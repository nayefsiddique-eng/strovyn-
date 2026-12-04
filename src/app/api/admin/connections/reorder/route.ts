import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  assertSameOriginCsrf,
  EditorialHttpError,
  enforceCmsRateLimit,
  mapCmsErrorToResponse,
} from '@/lib/cms/http';
import { requireStaffSession } from '@/lib/cms/staffAuth';
import { reorderFeaturedConnections } from '@/lib/cms/featuredConnectionsService';
import { readJsonBodyWithLimit } from '@/lib/security/requestLimits';

export async function POST(req: Request) {
  try {
    assertSameOriginCsrf(req);
    await enforceCmsRateLimit(req, 'connections_reorder', 40, 60_000);
    const staff = await requireStaffSession({ action: 'article:edit_draft' });

    const bodyCheck = await readJsonBodyWithLimit(req, 32 * 1024);
    if (!bodyCheck.ok) {
      throw new EditorialHttpError(400, 'BAD_REQUEST', bodyCheck.error ?? 'Invalid JSON body.');
    }

    const connections = await reorderFeaturedConnections(staff, bodyCheck.data);
    revalidatePath('/');
    return NextResponse.json({ success: true, connections });
  } catch (err) {
    return mapCmsErrorToResponse(err);
  }
}
