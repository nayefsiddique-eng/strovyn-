import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  assertSameOriginCsrf,
  EditorialHttpError,
  enforceCmsRateLimit,
  mapCmsErrorToResponse,
} from '@/lib/cms/http';
import { requireStaffSession } from '@/lib/cms/staffAuth';
import { uploadFeaturedConnectionImage } from '@/lib/cms/featuredConnectionsService';
import { UuidParamSchema } from '@/lib/cms/validators';

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: Request, context: RouteContext) {
  try {
    assertSameOriginCsrf(req);
    await enforceCmsRateLimit(req, 'connections_image_upload', 30, 60_000);
    const staff = await requireStaffSession({ action: 'article:edit_draft' });
    const { id } = await context.params;
    const parsed = UuidParamSchema.safeParse(id);
    if (!parsed.success) {
      throw new EditorialHttpError(400, 'BAD_REQUEST', 'Invalid connection identifier.');
    }

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      throw new EditorialHttpError(400, 'BAD_REQUEST', 'Missing image file.');
    }
    const rawKind = formData.get('kind');
    const kind = rawKind === 'work' ? 'work' : 'profile';

    const connection = await uploadFeaturedConnectionImage(staff, parsed.data, file, kind);
    revalidatePath('/');
    return NextResponse.json({ success: true, connection }, { status: 201 });
  } catch (err) {
    return mapCmsErrorToResponse(err);
  }
}
