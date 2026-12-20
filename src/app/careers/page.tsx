import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getPublicOpenVacancies } from '@/lib/cms/publicCareers';
import { PublicCareersClient } from '@/components/careers/PublicCareersClient';

export const metadata: Metadata = {
  title: 'Careers — Painting & Trade Roles in Adelaide',
  description:
    'Apply for residential, heritage, and commercial painting roles with STROVYN Painting Co. across Adelaide, South Australia.',
  alternates: { canonical: '/careers' },
};

async function CareersDynamicContent() {
  const vacancies = await getPublicOpenVacancies();
  return <PublicCareersClient vacancies={vacancies} />;
}

export default function CareersPage() {
  return (
    <Suspense fallback={<PublicCareersClient vacancies={[]} isLoading />}>
      <CareersDynamicContent />
    </Suspense>
  );
}
