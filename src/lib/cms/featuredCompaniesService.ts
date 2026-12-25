import 'server-only';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { createServiceRoleClient, isServiceRoleConfigured } from '@/lib/supabase/serviceRole';
import { EditorialHttpError } from './http';
import { hasEditorialPermission } from './rbac';
import type { StaffProfile } from './roles';
import { validateUploadFile } from '@/lib/security/fileValidation';
import {
  INITIAL_DEFAULT_COMPANIES,
  type FeaturedCompanyAuditEntry,
  type FeaturedCompanyRecord,
  type PublicFeaturedCompany,
} from './featuredCompaniesTypes';

export {
  INITIAL_DEFAULT_COMPANIES,
  type FeaturedCompanyAuditEntry,
  type FeaturedCompanyRecord,
  type PublicFeaturedCompany,
};

const OptionalHttpUrlSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((v) => (typeof v === 'string' && v.trim() ? v.trim() : null))
  .refine(
    (v) => {
      if (!v) return true;
      if (v.length > 500) return false;
      try {
        const u = new URL(v);
        return u.protocol === 'https:' || u.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Website URL must be a valid https:// or http:// address.' }
  );

export const CreateCompanySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters.')
    .max(120, 'Company name must be 120 characters or fewer.'),
  website_url: OptionalHttpUrlSchema.optional(),
  is_visible: z.boolean().optional().default(false),
  approval_confirmed: z.boolean().optional().default(false),
});

export const UpdateCompanySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters.')
    .max(120, 'Company name must be 120 characters or fewer.')
    .optional(),
  website_url: OptionalHttpUrlSchema.optional(),
  is_visible: z.boolean().optional(),
  approval_confirmed: z.boolean().optional(),
  sort_order: z.number().int().min(0).max(10000).optional(),
  remove_logo: z.boolean().optional(),
});

export const ReorderCompaniesSchema = z.object({
  orderedIds: z.array(z.string().uuid()).min(1).max(200),
});

function assertActiveStaff(staff: StaffProfile): void {
  if (!staff.is_active) {
    throw new EditorialHttpError(403, 'FORBIDDEN', 'Staff account is inactive.');
  }
}

function assertCanReadAdmin(staff: StaffProfile): void {
  assertActiveStaff(staff);
  if (!hasEditorialPermission(staff.role, 'article:read_unpublished')) {
    throw new EditorialHttpError(403, 'FORBIDDEN', 'Staff role required.');
  }
}

function assertCanPublishOrManageVisibility(staff: StaffProfile): void {
  assertActiveStaff(staff);
  if (staff.role !== 'admin' && staff.role !== 'publisher') {
    throw new EditorialHttpError(
      403,
      'FORBIDDEN',
      'Only publishers or administrators can publish, hide, reorder, or delete Featured Companies.'
    );
  }
}

function isMissingTableError(err: { code?: string; message?: string } | null | undefined): boolean {
  if (!err) return false;
  const msg = String(err.message || '').toLowerCase();
  return (
    err.code === 'PGRST205' ||
    err.code === '42P01' ||
    msg.includes('featured_companies') && (msg.includes('does not exist') || msg.includes('schema cache'))
  );
}

// ----------------------------------------------------------------------------
// Isolated Local Fallback Store (used strictly when the remote Supabase table
// has not been migrated yet during local review — never mutates remote DBs).
// ----------------------------------------------------------------------------
function getLocalStoreDir(): string {
  return path.join(process.cwd(), '.next', 'local-cms-data');
}

function getLocalStorePath(): string {
  return path.join(getLocalStoreDir(), 'featured-companies.json');
}

export function getLocalLogosDir(): string {
  return path.join(getLocalStoreDir(), 'company-logos');
}

interface LocalStoreShape {
  companies: FeaturedCompanyRecord[];
  audit: Array<{
    id: string;
    company_id: string;
    actor_name: string;
    action: string;
    details: Record<string, unknown>;
    created_at: string;
  }>;
}

function readLocalStore(): LocalStoreShape {
  const storePath = getLocalStorePath();
  if (fs.existsSync(storePath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8')) as LocalStoreShape;
      if (Array.isArray(parsed.companies)) {
        return {
          companies: parsed.companies,
          audit: Array.isArray(parsed.audit) ? parsed.audit : [],
        };
      }
    } catch {
      // Fall through to re-seed cleanly
    }
  }
  const now = new Date().toISOString();
  const seeded: LocalStoreShape = {
    companies: INITIAL_DEFAULT_COMPANIES.map((c) => ({
      id: crypto.randomUUID(),
      name: c.name,
      website_url: c.website_url,
      logo_url: null,
      logo_storage_path: null,
      is_visible: true,
      sort_order: c.sort_order,
      approval_confirmed: true,
      created_at: now,
      updated_at: now,
    })),
    audit: [],
  };
  writeLocalStore(seeded);
  return seeded;
}

function writeLocalStore(data: LocalStoreShape): void {
  fs.mkdirSync(getLocalStoreDir(), { recursive: true });
  fs.writeFileSync(getLocalStorePath(), JSON.stringify(data, null, 2), 'utf8');
}

function canUseLocalFallbackStore(): boolean {
  if (process.env.VERCEL || process.env.NETLIFY) return false;
  if (process.env.PRODUCTION_DEPLOYMENT === 'true') return false;
  return true;
}

function mapCompanyRow(r: Record<string, unknown>): FeaturedCompanyRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    website_url: (r.website_url as string | null) ?? null,
    logo_url: (r.logo_url as string | null) ?? null,
    logo_storage_path: (r.logo_storage_path as string | null) ?? null,
    is_visible: Boolean(r.is_visible),
    sort_order: Number(r.sort_order ?? 0),
    approval_confirmed: Boolean(r.approval_confirmed),
    created_at: String(r.created_at),
    updated_at: String(r.updated_at),
  };
}

async function recordAuditDb(
  companyId: string,
  staffId: string,
  action: string,
  details: Record<string, unknown> = {}
): Promise<void> {
  const client = createServiceRoleClient();
  await client.from('featured_companies_audit_log').insert({
    company_id: companyId,
    actor_staff_id: staffId,
    action,
    details,
  });
}

export async function listFeaturedCompaniesForAdmin(
  staff: StaffProfile
): Promise<{ companies: FeaturedCompanyRecord[]; storageMode: 'supabase' | 'local' }> {
  assertCanReadAdmin(staff);

  if (isServiceRoleConfigured()) {
    const client = createServiceRoleClient();
    const { data, error } = await client
      .from('featured_companies')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (!error) {
      return {
        companies: ((data ?? []) as Array<Record<string, unknown>>).map(mapCompanyRow),
        storageMode: 'supabase',
      };
    }

    if (!isMissingTableError(error) || !canUseLocalFallbackStore()) {
      throw new EditorialHttpError(500, 'INTERNAL_ERROR', error.message);
    }
  } else if (!canUseLocalFallbackStore()) {
    throw new EditorialHttpError(503, 'INTERNAL_ERROR', 'Database not configured.');
  }

  const local = readLocalStore();
  return {
    companies: [...local.companies].sort((a, b) => a.sort_order - b.sort_order),
    storageMode: 'local',
  };
}

export async function getFeaturedCompanyAuditForAdmin(
  staff: StaffProfile,
  companyId: string
): Promise<FeaturedCompanyAuditEntry[]> {
  assertCanReadAdmin(staff);

  if (isServiceRoleConfigured()) {
    const client = createServiceRoleClient();
    const eventsRes = await client
      .from('featured_companies_audit_log')
      .select('id, action, actor_staff_id, details, created_at')
      .eq('company_id', companyId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!eventsRes.error) {
      const { data: staffRows } = await client.from('staff_users').select('id, full_name');
      const staffMap = new Map<string, string>();
      for (const s of (staffRows ?? []) as Array<{ id: string; full_name: string }>) {
        staffMap.set(s.id, s.full_name);
      }
      return (
        (eventsRes.data ?? []) as Array<{
          id: string;
          action: string;
          actor_staff_id: string | null;
          details: Record<string, unknown>;
          created_at: string;
        }>
      ).map((e) => ({
        id: e.id,
        action: e.action,
        actor_name: e.actor_staff_id ? staffMap.get(e.actor_staff_id) ?? 'Staff' : 'System',
        details: e.details ?? {},
        created_at: e.created_at,
      }));
    }

    if (!isMissingTableError(eventsRes.error) || !canUseLocalFallbackStore()) {
      throw new EditorialHttpError(500, 'INTERNAL_ERROR', eventsRes.error.message);
    }
  }

  const local = readLocalStore();
  return local.audit
    .filter((a) => a.company_id === companyId)
    .slice(0, 20)
    .map((a) => ({
      id: a.id,
      action: a.action,
      actor_name: a.actor_name,
      details: a.details,
      created_at: a.created_at,
    }));
}

export async function createFeaturedCompany(
  staff: StaffProfile,
  rawInput: unknown
): Promise<FeaturedCompanyRecord> {
  assertCanReadAdmin(staff);
  const parsed = CreateCompanySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new EditorialHttpError(
      400,
      'BAD_REQUEST',
      parsed.error.issues[0]?.message ?? 'Invalid company details.'
    );
  }
  const input = parsed.data;
  if (input.is_visible) {
    assertCanPublishOrManageVisibility(staff);
    if (!input.approval_confirmed) {
      throw new EditorialHttpError(
        400,
        'BAD_REQUEST',
        'Please confirm client approval before making a company visible on the public homepage.'
      );
    }
  }

  if (isServiceRoleConfigured()) {
    const client = createServiceRoleClient();
    const { data: maxOrderRow, error: maxErr } = await client
      .from('featured_companies')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!maxErr) {
      const nextSortOrder =
        typeof (maxOrderRow as { sort_order?: number } | null)?.sort_order === 'number'
          ? Number((maxOrderRow as { sort_order: number }).sort_order) + 1
          : 0;

      const { data, error } = await client
        .from('featured_companies')
        .insert({
          name: input.name,
          website_url: input.website_url ?? null,
          is_visible: Boolean(input.is_visible),
          approval_confirmed: Boolean(input.approval_confirmed),
          sort_order: nextSortOrder,
          created_by: staff.id,
          updated_by: staff.id,
        })
        .select('*')
        .single();

      if (error || !data) {
        throw new EditorialHttpError(500, 'INTERNAL_ERROR', error?.message ?? 'Failed to create company.');
      }
      await recordAuditDb(String((data as { id: string }).id), staff.id, 'create', {
        name: input.name,
        is_visible: Boolean(input.is_visible),
      });
      return mapCompanyRow(data as Record<string, unknown>);
    }

    if (!isMissingTableError(maxErr) || !canUseLocalFallbackStore()) {
      throw new EditorialHttpError(500, 'INTERNAL_ERROR', maxErr.message);
    }
  }

  const local = readLocalStore();
  const nextSort =
    local.companies.length > 0
      ? Math.max(...local.companies.map((c) => c.sort_order)) + 1
      : 0;
  const now = new Date().toISOString();
  const created: FeaturedCompanyRecord = {
    id: crypto.randomUUID(),
    name: input.name,
    website_url: input.website_url ?? null,
    logo_url: null,
    logo_storage_path: null,
    is_visible: Boolean(input.is_visible),
    sort_order: nextSort,
    approval_confirmed: Boolean(input.approval_confirmed),
    created_at: now,
    updated_at: now,
  };
  local.companies.push(created);
  local.audit.unshift({
    id: crypto.randomUUID(),
    company_id: created.id,
    actor_name: staff.full_name,
    action: 'create',
    details: { name: created.name, is_visible: created.is_visible },
    created_at: now,
  });
  writeLocalStore(local);
  return created;
}

export async function updateFeaturedCompany(
  staff: StaffProfile,
  id: string,
  rawInput: unknown
): Promise<FeaturedCompanyRecord> {
  assertCanReadAdmin(staff);
  const parsed = UpdateCompanySchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new EditorialHttpError(
      400,
      'BAD_REQUEST',
      parsed.error.issues[0]?.message ?? 'Invalid company update payload.'
    );
  }
  const input = parsed.data;

  if (isServiceRoleConfigured()) {
    const client = createServiceRoleClient();
    const { data: existing, error: fetchErr } = await client
      .from('featured_companies')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!fetchErr) {
      if (!existing) {
        throw new EditorialHttpError(404, 'NOT_FOUND', 'Company record not found.');
      }
      const current = mapCompanyRow(existing as Record<string, unknown>);
      if (
        current.is_visible ||
        (input.is_visible !== undefined && input.is_visible !== current.is_visible) ||
        input.sort_order !== undefined
      ) {
        assertCanPublishOrManageVisibility(staff);
      }

      const nextVisible = input.is_visible !== undefined ? input.is_visible : current.is_visible;
      const nextApproved =
        input.approval_confirmed !== undefined
          ? input.approval_confirmed
          : current.approval_confirmed;

      if (nextVisible && !nextApproved) {
        throw new EditorialHttpError(
          400,
          'BAD_REQUEST',
          'Please confirm client approval before making this company visible on the homepage carousel.'
        );
      }

      const patch: Record<string, unknown> = { updated_by: staff.id };
      if (input.name !== undefined) patch.name = input.name;
      if (input.website_url !== undefined) patch.website_url = input.website_url;
      if (input.is_visible !== undefined) patch.is_visible = input.is_visible;
      if (input.approval_confirmed !== undefined) patch.approval_confirmed = input.approval_confirmed;
      if (input.sort_order !== undefined) patch.sort_order = input.sort_order;
      if (input.remove_logo) {
        if (current.logo_storage_path) {
          await client.storage.from('project-photos').remove([current.logo_storage_path]).catch(() => {});
        }
        patch.logo_url = null;
        patch.logo_storage_path = null;
      }

      const { data: updated, error: updErr } = await client
        .from('featured_companies')
        .update(patch)
        .eq('id', id)
        .select('*')
        .single();

      if (updErr || !updated) {
        throw new EditorialHttpError(500, 'INTERNAL_ERROR', updErr?.message ?? 'Update failed.');
      }
      await recordAuditDb(
        id,
        staff.id,
        input.is_visible !== undefined && input.is_visible !== current.is_visible
          ? input.is_visible
            ? 'visibility_shown'
            : 'visibility_hidden'
          : 'update',
        { fields: Object.keys(patch).filter((k) => k !== 'updated_by') }
      );
      return mapCompanyRow(updated as Record<string, unknown>);
    }

    if (!isMissingTableError(fetchErr) || !canUseLocalFallbackStore()) {
      throw new EditorialHttpError(500, 'INTERNAL_ERROR', fetchErr.message);
    }
  }

  const local = readLocalStore();
  const idx = local.companies.findIndex((c) => c.id === id);
  if (idx === -1) {
    throw new EditorialHttpError(404, 'NOT_FOUND', 'Company record not found.');
  }
  const current = local.companies[idx];
  if (
    current.is_visible ||
    (input.is_visible !== undefined && input.is_visible !== current.is_visible) ||
    input.sort_order !== undefined
  ) {
    assertCanPublishOrManageVisibility(staff);
  }
  const nextVisible = input.is_visible !== undefined ? input.is_visible : current.is_visible;
  const nextApproved =
    input.approval_confirmed !== undefined ? input.approval_confirmed : current.approval_confirmed;
  if (nextVisible && !nextApproved) {
    throw new EditorialHttpError(
      400,
      'BAD_REQUEST',
      'Please confirm client approval before making this company visible on the homepage carousel.'
    );
  }

  if (input.remove_logo && current.logo_storage_path) {
    const filePath = path.join(getLocalLogosDir(), path.basename(current.logo_storage_path));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  const now = new Date().toISOString();
  const updated: FeaturedCompanyRecord = {
    ...current,
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.website_url !== undefined ? { website_url: input.website_url } : {}),
    ...(input.is_visible !== undefined ? { is_visible: input.is_visible } : {}),
    ...(input.approval_confirmed !== undefined ? { approval_confirmed: input.approval_confirmed } : {}),
    ...(input.sort_order !== undefined ? { sort_order: input.sort_order } : {}),
    ...(input.remove_logo ? { logo_url: null, logo_storage_path: null } : {}),
    updated_at: now,
  };
  local.companies[idx] = updated;
  local.audit.unshift({
    id: crypto.randomUUID(),
    company_id: id,
    actor_name: staff.full_name,
    action:
      input.is_visible !== undefined && input.is_visible !== current.is_visible
        ? input.is_visible
          ? 'visibility_shown'
          : 'visibility_hidden'
        : 'update',
    details: { name: updated.name, is_visible: updated.is_visible },
    created_at: now,
  });
  writeLocalStore(local);
  return updated;
}

export async function uploadFeaturedCompanyLogo(
  staff: StaffProfile,
  id: string,
  file: File
): Promise<FeaturedCompanyRecord> {
  assertCanReadAdmin(staff);

  const buf = Buffer.from(await file.arrayBuffer());
  const validation = validateUploadFile(
    buf,
    file.name,
    file.type,
    ['image/png', 'image/webp'],
    5 * 1024 * 1024
  );
  if (!validation.valid || !validation.sanitizedFilename) {
    throw new EditorialHttpError(
      400,
      'BAD_REQUEST',
      validation.error ?? 'Please upload a valid transparent PNG or WebP logo under 5MB.'
    );
  }

  if (isServiceRoleConfigured()) {
    const client = createServiceRoleClient();
    const { data: existing, error: fetchErr } = await client
      .from('featured_companies')
      .select('id, is_visible, logo_storage_path')
      .eq('id', id)
      .maybeSingle();

    if (!fetchErr) {
      if (!existing) {
        throw new EditorialHttpError(404, 'NOT_FOUND', 'Company record not found.');
      }
      if ((existing as { is_visible: boolean }).is_visible) {
        assertCanPublishOrManageVisibility(staff);
      }

      const storagePath = `companies/${id}/${validation.sanitizedFilename}`;
      const { data: upData, error: upErr } = await client.storage
        .from('project-photos')
        .upload(storagePath, buf, {
          contentType: validation.detectedType || file.type,
          upsert: false,
        });

      if (upErr || !upData) {
        throw new EditorialHttpError(500, 'INTERNAL_ERROR', upErr?.message ?? 'Logo upload failed.');
      }

      const oldPath = (existing as { logo_storage_path?: string | null }).logo_storage_path;
      if (oldPath) {
        await client.storage.from('project-photos').remove([oldPath]).catch(() => {});
      }

      const { data: pubData } = client.storage.from('project-photos').getPublicUrl(upData.path);
      const { data: updated, error: updErr } = await client
        .from('featured_companies')
        .update({
          logo_url: pubData.publicUrl,
          logo_storage_path: upData.path,
          updated_by: staff.id,
        })
        .eq('id', id)
        .select('*')
        .single();

      if (updErr || !updated) {
        throw new EditorialHttpError(500, 'INTERNAL_ERROR', updErr?.message ?? 'Failed to save logo.');
      }
      await recordAuditDb(id, staff.id, 'upload_logo', { storage_path: upData.path });
      return mapCompanyRow(updated as Record<string, unknown>);
    }

    if (!isMissingTableError(fetchErr) || !canUseLocalFallbackStore()) {
      throw new EditorialHttpError(500, 'INTERNAL_ERROR', fetchErr.message);
    }
  }

  const local = readLocalStore();
  const idx = local.companies.findIndex((c) => c.id === id);
  if (idx === -1) {
    throw new EditorialHttpError(404, 'NOT_FOUND', 'Company record not found.');
  }
  const current = local.companies[idx];
  if (current.is_visible) {
    assertCanPublishOrManageVisibility(staff);
  }

  fs.mkdirSync(getLocalLogosDir(), { recursive: true });
  const safeName = `${id}-${validation.sanitizedFilename}`;
  if (current.logo_storage_path) {
    const prevPath = path.join(getLocalLogosDir(), path.basename(current.logo_storage_path));
    if (fs.existsSync(prevPath)) fs.unlinkSync(prevPath);
  }
  fs.writeFileSync(path.join(getLocalLogosDir(), safeName), buf);

  const now = new Date().toISOString();
  const updated: FeaturedCompanyRecord = {
    ...current,
    logo_url: `/api/company-logos/${encodeURIComponent(safeName)}`,
    logo_storage_path: safeName,
    updated_at: now,
  };
  local.companies[idx] = updated;
  local.audit.unshift({
    id: crypto.randomUUID(),
    company_id: id,
    actor_name: staff.full_name,
    action: 'upload_logo',
    details: { filename: safeName },
    created_at: now,
  });
  writeLocalStore(local);
  return updated;
}

export async function reorderFeaturedCompanies(
  staff: StaffProfile,
  rawInput: unknown
): Promise<FeaturedCompanyRecord[]> {
  assertCanPublishOrManageVisibility(staff);
  const parsed = ReorderCompaniesSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new EditorialHttpError(400, 'BAD_REQUEST', 'Invalid company reorder payload.');
  }

  if (isServiceRoleConfigured()) {
    const client = createServiceRoleClient();
    const { error: probeErr } = await client
      .from('featured_companies')
      .select('id')
      .limit(1);

    if (!probeErr) {
      for (let i = 0; i < parsed.data.orderedIds.length; i++) {
        await client
          .from('featured_companies')
          .update({ sort_order: i, updated_by: staff.id })
          .eq('id', parsed.data.orderedIds[i]);
      }
      if (parsed.data.orderedIds[0]) {
        await recordAuditDb(parsed.data.orderedIds[0], staff.id, 'reorder', {
          count: parsed.data.orderedIds.length,
        });
      }
      const res = await listFeaturedCompaniesForAdmin(staff);
      return res.companies;
    }

    if (!isMissingTableError(probeErr) || !canUseLocalFallbackStore()) {
      throw new EditorialHttpError(500, 'INTERNAL_ERROR', probeErr.message);
    }
  }

  const local = readLocalStore();
  const orderMap = new Map(parsed.data.orderedIds.map((cid, index) => [cid, index]));
  local.companies = local.companies.map((c) =>
    orderMap.has(c.id) ? { ...c, sort_order: orderMap.get(c.id)! } : c
  );
  local.companies.sort((a, b) => a.sort_order - b.sort_order);
  writeLocalStore(local);
  return local.companies;
}

export async function deleteFeaturedCompany(staff: StaffProfile, id: string): Promise<void> {
  assertCanPublishOrManageVisibility(staff);

  if (isServiceRoleConfigured()) {
    const client = createServiceRoleClient();
    const { data: existing, error: fetchErr } = await client
      .from('featured_companies')
      .select('id, logo_storage_path')
      .eq('id', id)
      .maybeSingle();

    if (!fetchErr) {
      if (!existing) {
        throw new EditorialHttpError(404, 'NOT_FOUND', 'Company record not found.');
      }
      const storagePath = (existing as { logo_storage_path?: string | null }).logo_storage_path;
      if (storagePath) {
        await client.storage.from('project-photos').remove([storagePath]).catch(() => {});
      }
      const { error } = await client.from('featured_companies').delete().eq('id', id);
      if (error) {
        throw new EditorialHttpError(500, 'INTERNAL_ERROR', error.message);
      }
      return;
    }

    if (!isMissingTableError(fetchErr) || !canUseLocalFallbackStore()) {
      throw new EditorialHttpError(500, 'INTERNAL_ERROR', fetchErr.message);
    }
  }

  const local = readLocalStore();
  const idx = local.companies.findIndex((c) => c.id === id);
  if (idx === -1) {
    throw new EditorialHttpError(404, 'NOT_FOUND', 'Company record not found.');
  }
  const removed = local.companies[idx];
  if (removed.logo_storage_path) {
    const filePath = path.join(getLocalLogosDir(), path.basename(removed.logo_storage_path));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  local.companies.splice(idx, 1);
  writeLocalStore(local);
}

export async function listVisibleFeaturedCompanies(): Promise<PublicFeaturedCompany[]> {
  if (isServiceRoleConfigured()) {
    try {
      const client = createServiceRoleClient();
      const { data, error } = await client
        .from('featured_companies')
        .select('id, name, website_url, logo_url')
        .eq('is_visible', true)
        .eq('approval_confirmed', true)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (!error) {
        if (!data || data.length === 0) return [];
        return (data as Array<Record<string, unknown>>).map((r) => ({
          id: String(r.id),
          name: String(r.name),
          href: (r.website_url as string | null) ?? null,
          logoUrl: (r.logo_url as string | null) ?? null,
        }));
      }

      if (!isMissingTableError(error)) {
        return INITIAL_DEFAULT_COMPANIES.map((c) => ({
          name: c.name,
          href: c.website_url,
          logoUrl: null,
        }));
      }
    } catch {
      return INITIAL_DEFAULT_COMPANIES.map((c) => ({
        name: c.name,
        href: c.website_url,
        logoUrl: null,
      }));
    }
  }

  if (canUseLocalFallbackStore()) {
    const local = readLocalStore();
    return [...local.companies]
      .filter((c) => c.is_visible && c.approval_confirmed)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((c) => ({
        id: c.id,
        name: c.name,
        href: c.website_url,
        logoUrl: c.logo_url,
      }));
  }

  return INITIAL_DEFAULT_COMPANIES.map((c) => ({
    name: c.name,
    href: c.website_url,
    logoUrl: null,
  }));
}
