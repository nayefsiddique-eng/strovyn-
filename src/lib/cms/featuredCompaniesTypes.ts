export interface FeaturedCompanyRecord {
  id: string;
  name: string;
  website_url: string | null;
  logo_url: string | null;
  logo_storage_path: string | null;
  is_visible: boolean;
  sort_order: number;
  approval_confirmed: boolean;
  created_at: string;
  updated_at: string;
}

export interface FeaturedCompanyAuditEntry {
  id: string;
  action: string;
  actor_name: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface PublicFeaturedCompany {
  id?: string;
  name: string;
  href: string | null;
  logoUrl?: string | null;
}

export const INITIAL_DEFAULT_COMPANIES: ReadonlyArray<{
  name: string;
  website_url: string;
  sort_order: number;
}> = [
  { name: 'Master Painters Australia', website_url: 'https://www.mpa.org.au/', sort_order: 0 },
  { name: 'Architecture SA', website_url: 'https://www.architecture.com.au/', sort_order: 1 },
  { name: 'Dulux Trade', website_url: 'https://www.duluxtrade.com.au/', sort_order: 2 },
  { name: 'Haymes Paint', website_url: 'https://www.haymespaint.com.au/', sort_order: 3 },
  { name: "Porter's Paints", website_url: 'https://www.porterspaints.com/', sort_order: 4 },
];
