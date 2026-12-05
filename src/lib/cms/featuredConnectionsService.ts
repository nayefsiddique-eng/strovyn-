import 'server-only';
import { z } from 'zod';
import { createServiceRoleClient, isServiceRoleConfigured } from '@/lib/supabase/serviceRole';
import { EditorialHttpError } from './http';
import { hasEditorialPermission } from './rbac';
import type { StaffProfile } from './roles';
import { validateUploadFile } from '@/lib/security/fileValidation';

import {
  CONNECTION_STATUSES,
  CONNECTION_TYPES,
  type ConnectionStatus,
  type ConnectionType,
  type FeaturedConnectionAuditEntry,
  type FeaturedConnectionRecord,
  type PublicFeaturedConnection,
} from './featuredConnectionsTypes';

export {
  CONNECTION_STATUSES,
  CONNECTION_TYPES,
  type ConnectionStatus,
  type ConnectionType,
  type FeaturedConnectionAuditEntry,
  type FeaturedConnectionRecord,
  type PublicFeaturedConnection,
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
    { message: 'Website URL must be a valid http:// or https:// address.' }
  );

const OptionalIsoDateSchema = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (typeof v !== 'string' || !v.trim()) return null;
    const d = new Date(v.trim());
    return Number.isNaN(d.getTime()) ? 'INVALID' : d.toISOString();
  })
  .refine((v) => v !== 'INVALID', { message: 'Invalid schedule date/time format.' });

export const CreateConnectionSchema = z.object({
  display_name: z.string().trim().min(2, 'Display name must be at least 2 characters.').max(120),
  connection_type: z.enum(CONNECTION_TYPES),
  relationship_description: z
    .string()
    .trim()
    .min(10, 'Relationship description must be at least 10 characters.')
    .max(400),
  website_url: OptionalHttpUrlSchema.optional(),
  social_url: OptionalHttpUrlSchema.optional(),
  image_url: OptionalHttpUrlSchema.optional(),
  work_images: z.array(z.string().url()).max(6).optional(),
  linked_project_id: z.union([z.string().uuid(), z.literal(''), z.null(), z.undefined()]).transform((v) => (v ? v : null)),
  publish_at: OptionalIsoDateSchema.optional(),
  unpublish_at: OptionalIsoDateSchema.optional(),
  approval_confirmed: z.boolean().default(false),
});

export const UpdateConnectionSchema = CreateConnectionSchema.partial().extend({
  status: z.enum(CONNECTION_STATUSES).optional(),
  sort_order: z.number().int().min(0).max(10000).optional(),
});

export const ReorderConnectionsSchema = z.object({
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

function assertCanPublishOrReorder(staff: StaffProfile): void {
  assertActiveStaff(staff);
  if (staff.role !== 'admin' && staff.role !== 'publisher') {
    throw new EditorialHttpError(
      403,
      'FORBIDDEN',
      'Only publishers or administrators can publish, unpublish, archive, or reorder Featured Connections.'
    );
  }
}

async function recordAudit(
  connectionId: string,
  staffId: string,
  action: string,
  details: Record<string, unknown> = {}
): Promise<void> {
  const client = createServiceRoleClient();
  await client.from('featured_connections_audit_log').insert({
    connection_id: connectionId,
    actor_staff_id: staffId,
    action,
    details,
  });
}

async function mapRowsWithProjects(
  rows: Array<Record<string, unknown>>
): Promise<FeaturedConnectionRecord[]> {
  if (rows.length === 0) return [];
  const client = createServiceRoleClient();
  const projectIds = Array.from(
    new Set(rows.map((r) => r.linked_project_id).filter((id): id is string => typeof id === 'string'))
  );
  const projMap = new Map<string, { slug: string; title: string }>();
  if (projectIds.length > 0) {
    const { data: projs } = await client
      .from('projects')
      .select('id, slug, title')
      .in('id', projectIds);
    for (const p of (projs ?? []) as Array<{ id: string; slug: string; title: string }>) {
      projMap.set(p.id, { slug: p.slug, title: p.title });
    }
  }

  return rows.map((r) => {
    const pid = typeof r.linked_project_id === 'string' ? r.linked_project_id : null;
    const linked = pid ? projMap.get(pid) : undefined;
    return {
      id: String(r.id),
      display_name: String(r.display_name),
      connection_type: r.connection_type as ConnectionType,
      relationship_description: String(r.relationship_description),
      website_url: (r.website_url as string | null) ?? null,
      social_url: (r.social_url as string | null) ?? null,
      image_url: (r.image_url as string | null) ?? null,
      image_storage_path: (r.image_storage_path as string | null) ?? null,
      work_images: Array.isArray(r.work_images)
        ? (r.work_images as unknown[]).filter((u): u is string => typeof u === 'string')
        : [],
      linked_project_id: pid,
      linked_project_slug: linked?.slug ?? null,
      linked_project_title: linked?.title ?? null,
      status: r.status as ConnectionStatus,
      sort_order: Number(r.sort_order ?? 0),
      publish_at: (r.publish_at as string | null) ?? null,
      unpublish_at: (r.unpublish_at as string | null) ?? null,
      approval_confirmed: Boolean(r.approval_confirmed),
      created_at: String(r.created_at),
      updated_at: String(r.updated_at),
    };
  });
}

export async function listFeaturedConnectionsForAdmin(
  staff: StaffProfile
): Promise<FeaturedConnectionRecord[]> {
  assertCanReadAdmin(staff);
  const client = createServiceRoleClient();
  const { data, error } = await client
    .from('featured_connections')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    throw new EditorialHttpError(500, 'INTERNAL_ERROR', error.message);
  }
  return mapRowsWithProjects((data ?? []) as Array<Record<string, unknown>>);
}

export async function getFeaturedConnectionAuditForAdmin(
  staff: StaffProfile,
  connectionId: string
): Promise<FeaturedConnectionAuditEntry[]> {
  assertCanReadAdmin(staff);
  const client = createServiceRoleClient();
  const [eventsRes, staffRes] = await Promise.all([
    client
      .from('featured_connections_audit_log')
      .select('id, action, actor_staff_id, details, created_at')
      .eq('connection_id', connectionId)
      .order('created_at', { ascending: false })
      .limit(20),
    client.from('staff_users').select('id, full_name'),
  ]);
  const staffMap = new Map<string, string>();
  for (const s of (staffRes.data ?? []) as Array<{ id: string; full_name: string }>) {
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

export async function createFeaturedConnection(
  staff: StaffProfile,
  rawInput: unknown
): Promise<FeaturedConnectionRecord> {
  assertCanReadAdmin(staff);
  const parsed = CreateConnectionSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new EditorialHttpError(
      400,
      'BAD_REQUEST',
      parsed.error.issues[0]?.message ?? 'Invalid connection details.'
    );
  }
  const input = parsed.data;
  const client = createServiceRoleClient();

  const { data: maxOrderRow } = await client
    .from('featured_connections')
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextSortOrder =
    typeof (maxOrderRow as { sort_order?: number } | null)?.sort_order === 'number'
      ? Number((maxOrderRow as { sort_order: number }).sort_order) + 1
      : 0;

  const { data, error } = await client
    .from('featured_connections')
    .insert({
      display_name: input.display_name,
      connection_type: input.connection_type,
      relationship_description: input.relationship_description,
      website_url: input.website_url ?? null,
      social_url: input.social_url ?? null,
      image_url: input.image_url ?? null,
      work_images: input.work_images ?? [],
      linked_project_id: input.linked_project_id ?? null,
      publish_at: input.publish_at ?? null,
      unpublish_at: input.unpublish_at ?? null,
      approval_confirmed: Boolean(input.approval_confirmed),
      status: 'draft',
      sort_order: nextSortOrder,
      created_by: staff.id,
      updated_by: staff.id,
    })
    .select('*')
    .single();

  if (error || !data) {
    throw new EditorialHttpError(500, 'INTERNAL_ERROR', error?.message ?? 'Failed to create connection.');
  }

  await recordAudit(String((data as { id: string }).id), staff.id, 'create', {
    display_name: input.display_name,
  });

  const mapped = await mapRowsWithProjects([data as Record<string, unknown>]);
  return mapped[0];
}

export async function updateFeaturedConnection(
  staff: StaffProfile,
  id: string,
  rawInput: unknown
): Promise<FeaturedConnectionRecord> {
  assertCanReadAdmin(staff);
  const parsed = UpdateConnectionSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new EditorialHttpError(
      400,
      'BAD_REQUEST',
      parsed.error.issues[0]?.message ?? 'Invalid connection update payload.'
    );
  }
  const input = parsed.data;
  const client = createServiceRoleClient();

  const { data: existing, error: fetchErr } = await client
    .from('featured_connections')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr) {
    throw new EditorialHttpError(500, 'INTERNAL_ERROR', fetchErr.message);
  }
  if (!existing) {
    throw new EditorialHttpError(404, 'NOT_FOUND', 'Featured connection not found.');
  }

  const current = existing as Record<string, unknown>;
  const currentStatus = current.status as ConnectionStatus;

  if (
    currentStatus !== 'draft' ||
    (input.status !== undefined && input.status !== currentStatus) ||
    input.sort_order !== undefined
  ) {
    assertCanPublishOrReorder(staff);
  }

  const nextStatus = input.status ?? currentStatus;
  const nextApproved =
    input.approval_confirmed !== undefined
      ? input.approval_confirmed
      : Boolean(current.approval_confirmed);

  if (nextStatus === 'published' && !nextApproved) {
    throw new EditorialHttpError(
      400,
      'BAD_REQUEST',
      'Please confirm that the featured person or organisation has approved their name, photograph, and relationship description before publishing.'
    );
  }

  const patch: Record<string, unknown> = { updated_by: staff.id };
  if (input.display_name !== undefined) patch.display_name = input.display_name;
  if (input.connection_type !== undefined) patch.connection_type = input.connection_type;
  if (input.relationship_description !== undefined) {
    patch.relationship_description = input.relationship_description;
  }
  if (input.website_url !== undefined) patch.website_url = input.website_url;
  if (input.social_url !== undefined) patch.social_url = input.social_url;
  if (input.image_url !== undefined) patch.image_url = input.image_url;
  if (input.work_images !== undefined) patch.work_images = input.work_images;
  if (input.linked_project_id !== undefined) patch.linked_project_id = input.linked_project_id;
  if (input.publish_at !== undefined) patch.publish_at = input.publish_at;
  if (input.unpublish_at !== undefined) patch.unpublish_at = input.unpublish_at;
  if (input.approval_confirmed !== undefined) patch.approval_confirmed = input.approval_confirmed;
  if (input.status !== undefined) patch.status = input.status;
  if (input.sort_order !== undefined) patch.sort_order = input.sort_order;

  const { data: updated, error: updErr } = await client
    .from('featured_connections')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (updErr || !updated) {
    throw new EditorialHttpError(500, 'INTERNAL_ERROR', updErr?.message ?? 'Update failed.');
  }

  const actionName =
    input.status && input.status !== currentStatus ? `status_${input.status}` : 'update';
  await recordAudit(id, staff.id, actionName, {
    fields: Object.keys(patch).filter((k) => k !== 'updated_by'),
  });

  const mapped = await mapRowsWithProjects([updated as Record<string, unknown>]);
  return mapped[0];
}

export async function uploadFeaturedConnectionImage(
  staff: StaffProfile,
  id: string,
  file: File,
  kind: 'profile' | 'work' = 'profile'
): Promise<FeaturedConnectionRecord> {
  assertCanReadAdmin(staff);
  const client = createServiceRoleClient();

  const { data: existing } = await client
    .from('featured_connections')
    .select('id, status, image_storage_path, work_images')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    throw new EditorialHttpError(404, 'NOT_FOUND', 'Featured connection not found.');
  }
  if ((existing as { status: string }).status !== 'draft') {
    assertCanPublishOrReorder(staff);
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const validation = validateUploadFile(
    buf,
    file.name,
    file.type,
    ['image/jpeg', 'image/png', 'image/webp'],
    10 * 1024 * 1024
  );
  if (!validation.valid || !validation.sanitizedFilename) {
    throw new EditorialHttpError(400, 'BAD_REQUEST', validation.error ?? 'Invalid image file.');
  }

  const storagePath = `connections/${id}/${Date.now()}-${validation.sanitizedFilename}`;
  const { data: upData, error: upErr } = await client.storage
    .from('project-photos')
    .upload(storagePath, buf, {
      contentType: validation.detectedType || file.type,
      upsert: false,
    });

  if (upErr || !upData) {
    throw new EditorialHttpError(500, 'INTERNAL_ERROR', upErr?.message ?? 'Upload failed.');
  }

  const { data: pubData } = client.storage.from('project-photos').getPublicUrl(upData.path);

  let updatePayload: Record<string, unknown>;
  if (kind === 'work') {
    const existingWork = Array.isArray((existing as { work_images?: unknown }).work_images)
      ? ((existing as { work_images: unknown[] }).work_images).filter(
          (u): u is string => typeof u === 'string'
        )
      : [];
    updatePayload = {
      work_images: [...existingWork, pubData.publicUrl].slice(0, 6),
      updated_by: staff.id,
    };
  } else {
    const oldStoragePath = (existing as { image_storage_path?: string | null }).image_storage_path;
    if (oldStoragePath) {
      await client.storage.from('project-photos').remove([oldStoragePath]).catch(() => {});
    }
    updatePayload = {
      image_url: pubData.publicUrl,
      image_storage_path: upData.path,
      updated_by: staff.id,
    };
  }

  const { data: updated, error: updErr } = await client
    .from('featured_connections')
    .update(updatePayload)
    .eq('id', id)
    .select('*')
    .single();

  if (updErr || !updated) {
    throw new EditorialHttpError(500, 'INTERNAL_ERROR', updErr?.message ?? 'Failed to save image.');
  }

  await recordAudit(id, staff.id, 'upload_image', { storage_path: upData.path });
  const mapped = await mapRowsWithProjects([updated as Record<string, unknown>]);
  return mapped[0];
}

export async function reorderFeaturedConnections(
  staff: StaffProfile,
  rawInput: unknown
): Promise<FeaturedConnectionRecord[]> {
  assertCanPublishOrReorder(staff);
  const parsed = ReorderConnectionsSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new EditorialHttpError(400, 'BAD_REQUEST', 'Invalid reorder payload.');
  }
  const client = createServiceRoleClient();
  for (let i = 0; i < parsed.data.orderedIds.length; i++) {
    await client
      .from('featured_connections')
      .update({ sort_order: i, updated_by: staff.id })
      .eq('id', parsed.data.orderedIds[i]);
  }
  if (parsed.data.orderedIds[0]) {
    await recordAudit(parsed.data.orderedIds[0], staff.id, 'reorder', {
      count: parsed.data.orderedIds.length,
    });
  }
  return listFeaturedConnectionsForAdmin(staff);
}

export async function deleteFeaturedConnection(
  staff: StaffProfile,
  id: string
): Promise<void> {
  assertCanPublishOrReorder(staff);
  const client = createServiceRoleClient();
  const { data: existing } = await client
    .from('featured_connections')
    .select('id, image_storage_path')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    throw new EditorialHttpError(404, 'NOT_FOUND', 'Featured connection not found.');
  }

  const storagePath = (existing as { image_storage_path?: string | null }).image_storage_path;
  if (storagePath) {
    await client.storage.from('project-photos').remove([storagePath]).catch(() => {});
  }

  const { error } = await client.from('featured_connections').delete().eq('id', id);
  if (error) {
    throw new EditorialHttpError(500, 'INTERNAL_ERROR', error.message);
  }
}

export async function listPublishedFeaturedConnections(): Promise<PublicFeaturedConnection[]> {
  if (!isServiceRoleConfigured()) return [];
  try {
    const client = createServiceRoleClient();
    const { data, error } = await client
      .from('featured_connections')
      .select('*')
      .eq('status', 'published')
      .eq('approval_confirmed', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) return [];

    const nowMs = Date.now();
    const activeRows = (data as Array<Record<string, unknown>>).filter((r) => {
      if (r.publish_at && Date.parse(String(r.publish_at)) > nowMs) return false;
      if (r.unpublish_at && Date.parse(String(r.unpublish_at)) <= nowMs) return false;
      return true;
    });

    if (activeRows.length === 0) return [];

    const projectIds = Array.from(
      new Set(activeRows.map((r) => r.linked_project_id).filter((id): id is string => typeof id === 'string'))
    );
    const projMap = new Map<string, { slug: string; title: string }>();
    if (projectIds.length > 0) {
      const { data: projs } = await client
        .from('projects')
        .select('id, slug, title, visibility_status')
        .in('id', projectIds)
        .eq('visibility_status', 'published');
      for (const p of (projs ?? []) as Array<{ id: string; slug: string; title: string }>) {
        projMap.set(p.id, { slug: p.slug, title: p.title });
      }
    }

    return activeRows.map((r) => {
      const pid = typeof r.linked_project_id === 'string' ? r.linked_project_id : null;
      const linked = pid ? projMap.get(pid) : undefined;
      return {
        id: String(r.id),
        display_name: String(r.display_name),
        connection_type: r.connection_type as ConnectionType,
        relationship_description: String(r.relationship_description),
        website_url: (r.website_url as string | null) ?? null,
        social_url: (r.social_url as string | null) ?? null,
        image_url: (r.image_url as string | null) ?? null,
        work_images: Array.isArray(r.work_images)
          ? (r.work_images as unknown[]).filter((u): u is string => typeof u === 'string')
          : [],
        linked_project_slug: linked?.slug ?? null,
        linked_project_title: linked?.title ?? null,
      };
    });
  } catch {
    return [];
  }
}
