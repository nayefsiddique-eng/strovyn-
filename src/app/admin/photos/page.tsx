import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { resolveAdminPageGate } from '@/lib/cms/adminServerGate';
import { getProjectByIdForAdmin, listProjectsForAdmin } from '@/lib/cms/projectsService';
import { SERVICES_DATA } from '@/data/servicesData';
import { AdminWorkspaceShell } from '@/components/cms/AdminWorkspaceShell';
import {
  AdminMediaManager,
  type MediaLibraryItem,
} from '@/components/cms/AdminMediaManager';
import {
  StaffAccessDeniedCard,
  StaffSignInCard,
} from '@/components/cms/StaffAuthGateCards';

async function AdminMediaContent() {
  await connection();
  const gate = await resolveAdminPageGate();
  if (gate.status === 'unauthenticated') {
    return <StaffSignInCard redirectTo="/admin/photos" />;
  }
  if (gate.status === 'denied') {
    return (
      <StaffAccessDeniedCard
        code={gate.code}
        status={gate.httpStatus}
        message={gate.message}
      />
    );
  }

  const dbProjectSummaries = await listProjectsForAdmin(gate.staff);
  const dbProjects = await Promise.all(
    dbProjectSummaries
      .filter((p): p is typeof p & { id: string } => Boolean(p.id))
      .map((p) => getProjectByIdForAdmin(gate.staff, p.id))
  );

  const items: MediaLibraryItem[] = [
    {
      id: 'home-hero',
      friendlyName: 'Homepage Hero Craftsmanship',
      category: 'homepage',
      assignedLocation: 'Homepage → Hero Banner',
      relatedEntityTitle: 'Homepage',
      uploadedAt: '2026-12-01',
      usageStatus: 'Published',
      thumbnailUrl: '/images/painting/hero-painting-craft.jpg',
      altText: 'Master painter cutting a crisp crimson edge against matte plaster wall in Adelaide',
    },
    {
      id: 'ba-before',
      friendlyName: 'Before STROVYN — Preparation in Progress',
      category: 'before_after',
      assignedLocation: 'Homepage → Before & After Showcase',
      relatedEntityTitle: 'The STROVYN Transformation',
      uploadedAt: '2026-12-04',
      usageStatus: 'Published',
      thumbnailUrl: '/images/before-after/before-strovyn.webp',
      altText:
        'Interior residential wall and timber floor masked with painter tape and drop sheets during surface preparation',
    },
    {
      id: 'ba-after',
      friendlyName: 'After STROVYN — Finished Living Space',
      category: 'before_after',
      assignedLocation: 'Homepage → Before & After Showcase',
      relatedEntityTitle: 'The STROVYN Transformation',
      uploadedAt: '2026-12-04',
      usageStatus: 'Published',
      thumbnailUrl: '/images/before-after/after-strovyn.webp',
      altText:
        'Completed residential living room with crisp matte white walls, clean trim lines, and finished styling',
    },
    ...dbProjects.flatMap((proj) => {
      const projUsageStatus =
        proj.visibility_status === 'published' ? ('Published' as const) : ('Draft' as const);
      return proj.images.map((img, idx): MediaLibraryItem => {
        const isCover = proj.main_image_url === img.image_url;
        const isBeforeAfter = img.image_role === 'before' || img.image_role === 'after';
        return {
          id: img.id,
          friendlyName:
            img.caption?.trim() ||
            `${proj.title} — ${isCover ? 'Cover' : img.image_role.toUpperCase()} ${idx + 1}`,
          category: isBeforeAfter ? 'before_after' : 'projects',
          assignedLocation: `Projects → ${proj.title}${isCover ? ' (Cover)' : ` (${img.image_role})`}`,
          relatedEntityTitle: proj.title,
          uploadedAt: (img.created_at || proj.updated_at || '2026-12-01').slice(0, 10),
          usageStatus: projUsageStatus,
          thumbnailUrl: img.image_url,
          altText: img.alt_text || `${proj.title} photograph ${idx + 1}`,
          editHref: `/admin/projects/${proj.id}`,
          projectId: proj.id,
          projectSlug: proj.slug,
          projectUpdatedAt: proj.updated_at,
          projectVisibilityStatus: proj.visibility_status,
          imageId: img.id,
          imageRole: img.image_role,
          pairKey: img.pair_key,
          sortOrder: img.sort_order,
          isCover,
        };
      });
    }),
    ...SERVICES_DATA.map((svc) => ({
      id: `svc-${svc.slug}`,
      friendlyName: `${svc.title}`,
      category: 'services' as const,
      assignedLocation: `Services → ${svc.title}`,
      relatedEntityTitle: svc.title,
      uploadedAt: '2026-11-20',
      usageStatus: 'Published' as const,
      thumbnailUrl: svc.heroImage,
      altText: `${svc.title} showcase photograph`,
    })),
  ];

  const viewerIdentity = {
    id: gate.staff.id,
    email: gate.staff.email,
    full_name: gate.staff.full_name,
    role: gate.staff.role,
  };

  const canPublish = gate.staff.role === 'admin' || gate.staff.role === 'publisher';

  return (
    <AdminWorkspaceShell staff={viewerIdentity} activeModule="media-library">
      <AdminMediaManager
        initialItems={items}
        projects={dbProjects.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          heroImage: p.main_image_url || p.images[0]?.image_url || '',
          galleryCount: p.images.length,
          visibilityStatus: p.visibility_status,
          updatedAt: p.updated_at,
        }))}
        canPublish={canPublish}
      />
    </AdminWorkspaceShell>
  );
}

export default function AdminPhotosPage() {
  return (
    <Suspense
      fallback={
        <main className="w-full min-h-screen bg-ivory text-charcoal flex items-center justify-center px-6 py-24 font-mono text-xs uppercase tracking-widest">
          Loading Media Manager...
        </main>
      }
    >
      <AdminMediaContent />
    </Suspense>
  );
}
