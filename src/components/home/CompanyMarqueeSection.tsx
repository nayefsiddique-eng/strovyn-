import React from 'react';
import { connection } from 'next/server';
import { listVisibleFeaturedCompanies } from '@/lib/cms/featuredCompaniesService';
import { CompanyMarqueeBand, DEFAULT_COMPANY_MARQUEE_ITEMS } from './CompanyMarqueeBand';

export { CompanyMarqueeBand, DEFAULT_COMPANY_MARQUEE_ITEMS };
export type { PublicFeaturedCompany as CompanyMarqueeItem } from '@/lib/cms/featuredCompaniesTypes';

export async function CompanyMarqueeSection() {
  await connection();
  const items = await listVisibleFeaturedCompanies();
  return <CompanyMarqueeBand items={items} />;
}
