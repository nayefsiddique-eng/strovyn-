import React from 'react';
import { unstable_noStore as noStore } from 'next/cache';
import { getPublicInsuranceStatus } from '@/lib/cms/insuranceService';
import { InsuranceTrustSection } from './InsuranceTrustSection';

/**
 * Server-side CMS gate for the homepage Public Liability Insurance section.
 * Displays the section only when an active, non-expired, certificate-backed
 * policy is published in the Insurance Compliance CMS.
 */
export async function HomeInsuranceSection() {
  noStore();
  const status = await getPublicInsuranceStatus();

  if (!status.isPublished) {
    return null;
  }

  return (
    <InsuranceTrustSection
      isVerified={status.isPublished}
      statement={status.statement}
    />
  );
}

export default HomeInsuranceSection;
