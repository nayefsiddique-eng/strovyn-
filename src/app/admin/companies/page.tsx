import React, { Suspense } from 'react';
import { connection } from 'next/server';
import { resolveAdminPageGate } from '@/lib/cms/adminServerGate';
import { listFeaturedCompaniesForAdmin } from '@/lib/cms/featuredCompaniesService';
import { AdminWorkspaceShell } from '@/components/cms/AdminWorkspaceShell';
import { AdminCompaniesWorkspace } from '@/components/cms/AdminCompaniesWorkspace';
import {
  StaffAccessDeniedCard,
  StaffSignInCard,
} from '@/components/cms/StaffAuthGateCards';

async function AdminCompaniesContent() {
  await connection();
  const gate = await resolveAdminPageGate('article:read_unpublished');
  if (gate.status === 'unauthenticated') {
    return <StaffSignInCard redirectTo="/admin/companies" />;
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

  const { companies, storageMode } = await listFeaturedCompaniesForAdmin(gate.staff);
  const viewerIdentity = {
    id: gate.staff.id,
    email: gate.staff.email,
    full_name: gate.staff.full_name,
    role: gate.staff.role,
  };
  const canPublish = gate.staff.role === 'admin' || gate.staff.role === 'publisher';

  return (
    <AdminWorkspaceShell staff={viewerIdentity} activeModule="featured-companies">
      <AdminCompaniesWorkspace
        initialCompanies={companies}
        canPublish={canPublish}
        storageMode={storageMode}
      />
    </AdminWorkspaceShell>
  );
}

export default function AdminCompaniesPage() {
  return (
    <Suspense
      fallback={
        <main className="w-full min-h-screen bg-ivory text-charcoal flex items-center justify-center px-6 py-24 font-mono text-xs uppercase tracking-widest">
          Loading Featured Companies...
        </main>
      }
    >
      <AdminCompaniesContent />
    </Suspense>
  );
}
