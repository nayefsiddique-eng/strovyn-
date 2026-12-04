import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  assertSameOriginCsrf,
  EditorialHttpError,
  enforceCmsRateLimit,
  mapCmsErrorToResponse,
} from '@/lib/cms/http';
import { requireStaffSession } from '@/lib/cms/staffAuth';
import {
  deleteFeaturedConnection,
  getFeaturedConnectionAuditForAdmin,
  updateFeaturedConnection,
} from '@/lib/cms/featuredConnectionsService';
import { UuidParamSchema } from '@/lib/cms/validators';
import { readJsonBodyWithLimit } from '@/lib/security/requestLimits';

type RouteContext = { params: Promise<{ id: string }> };

function parseId(raw: string): string {
  const parsed = UuidParamSchema.safeParse(raw);
  if (!parsed.success) {
    throw new EditorialHttpError(400, 'BAD_REQUEST', 'Invalid connection identifier.');
  }
  return parsed.data;
}

export async function GET(_req: Request, context: RouteContext) {
  try {
    const staff = await requireStaffSession({ action: 'article:read_unpublished' });
    const { id } = await context.params;
    const connectionId = parseId(id);
    const audit = await getFeaturedConnectionAuditForAdmin(staff, connectionId);
    return NextResponse.json(
      { success: true, audit },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch (err) {
    return mapCmsErrorToResponse(err);
  }
}

export async function PATCH(req: Request, context: RouteContext) {
  try {
    assertSameOriginCsrf(req);
    await enforceCmsRateLimit(req, 'connections_update', 40, 60_000);
    const staff = await requireStaffSession({ action: 'article:edit_draft' });
    const { id } = await context.params;
    const connectionId = parseId(id);

    const bodyCheck = await readJsonBodyWithLimit(req, 64 * 1024);
    if (!bodyCheck.ok) {
      throw new EditorialHttpError(400, 'BAD_REQUEST', bodyCheck.error ?? 'Invalid JSON body.');
    }

    const connection = await updateFeaturedConnection(staff, connectionId, bodyCheck.data);
    revalidatePath('/');
    return NextResponse.json({ success: true, connection });
  } catch (err) {
    return mapCmsErrorToResponse(err);
  }
}

export async function DELETE(req: Request, context: RouteContext) {
  try {
    assertSameOriginCsrf(req);
    await enforceCmsRateLimit(req, 'connections_delete', 20, 60_000);
    const staff = await requireStaffSession({ action: 'article:edit_draft' });
    const { id } = await context.params;
    const connectionId = parseId(id);

    await deleteFeaturedConnection(staff, connectionId);
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (err) {
    return mapCmsErrorToResponse(err);
  }
}
