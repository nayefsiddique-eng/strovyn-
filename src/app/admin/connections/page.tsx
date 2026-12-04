import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { resolveAdminPageGate } from '@/lib/cms/adminServerGate';
import { listFeaturedConnectionsForAdmin } from '@/lib/cms/featuredConnectionsService';
import { listProjectsForAdmin } from '@/lib/cms/projectsService';
import { AdminWorkspaceShell } from '@/components/cms/AdminWorkspaceShell';
import { AdminConnectionsWorkspace } from '@/components/cms/AdminConnectionsWorkspace';
import {
  StaffAccessDeniedCard,
  StaffSignInCard,
} from '@/components/cms/StaffAuthGateCards';

async function AdminConnectionsContent() {
  await connection();
  const gate = await resolveAdminPageGate('article:read_unpublished');
  if (gate.status === 'unauthenticated') {
    return <StaffSignInCard redirectTo="/admin/connections" />;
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

  const [connections, projects] = await Promise.all([
    listFeaturedConnectionsForAdmin(gate.staff),
    listProjectsForAdmin(gate.staff),
  ]);

  const viewerIdentity = {
    id: gate.staff.id,
    email: gate.staff.email,
    full_name: gate.staff.full_name,
    role: gate.staff.role,
  };

  const canPublish = gate.staff.role === 'admin' || gate.staff.role === 'publisher';

  return (
    <AdminWorkspaceShell staff={viewerIdentity} activeModule="featured-connections">
      <AdminConnectionsWorkspace
        initialConnections={connections}
        projects={projects
          .filter((p): p is typeof p & { id: string } => Boolean(p.id))
          .map((p) => ({ id: p.id, slug: p.slug, title: p.title }))}
        canPublish={canPublish}
      />
    </AdminWorkspaceShell>
  );
}

export default function AdminConnectionsPage() {
  return (
    <Suspense
      fallback={
        <main className="w-full min-h-screen bg-ivory text-charcoal flex items-center justify-center px-6 py-24 font-mono text-xs uppercase tracking-widest">
          Loading Featured Connections...
        </main>
      }
    >
      <AdminConnectionsContent />
    </Suspense>
  );
}
