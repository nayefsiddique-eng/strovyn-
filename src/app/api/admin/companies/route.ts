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
  createFeaturedCompany,
  listFeaturedCompaniesForAdmin,
} from '@/lib/cms/featuredCompaniesService';
import { readJsonBodyWithLimit } from '@/lib/security/requestLimits';

export async function GET() {
  try {
    const staff = await requireStaffSession({ action: 'article:read_unpublished' });
    const data = await listFeaturedCompaniesForAdmin(staff);
    return NextResponse.json(
      { success: true, companies: data.companies, storageMode: data.storageMode },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch (err) {
    return mapCmsErrorToResponse(err);
  }
}

export async function POST(req: Request) {
  try {
    assertSameOriginCsrf(req);
    await enforceCmsRateLimit(req, 'companies_create', 30, 60_000);
    const staff = await requireStaffSession({ action: 'article:edit_draft' });

    const bodyCheck = await readJsonBodyWithLimit(req, 64 * 1024);
    if (!bodyCheck.ok) {
      throw new EditorialHttpError(400, 'BAD_REQUEST', bodyCheck.error ?? 'Invalid JSON body.');
    }

    const company = await createFeaturedCompany(staff, bodyCheck.data);
    revalidatePath('/');
    return NextResponse.json({ success: true, company }, { status: 201 });
  } catch (err) {
    return mapCmsErrorToResponse(err);
  }
}
