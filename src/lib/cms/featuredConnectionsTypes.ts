export const CONNECTION_TYPES = [
  'Builder',
  'Architect',
  'Supplier',
  'Collaborator',
  'Professional',
  'Other',
] as const;
export type ConnectionType = (typeof CONNECTION_TYPES)[number];

export const CONNECTION_STATUSES = ['draft', 'published', 'archived'] as const;
export type ConnectionStatus = (typeof CONNECTION_STATUSES)[number];

export interface FeaturedConnectionAuditEntry {
  id: string;
  action: string;
  actor_name: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface FeaturedConnectionRecord {
  id: string;
  display_name: string;
  connection_type: ConnectionType;
  relationship_description: string;
  website_url: string | null;
  social_url: string | null;
  image_url: string | null;
  image_storage_path: string | null;
  work_images: string[];
  linked_project_id: string | null;
  linked_project_slug: string | null;
  linked_project_title: string | null;
  status: ConnectionStatus;
  sort_order: number;
  publish_at: string | null;
  unpublish_at: string | null;
  approval_confirmed: boolean;
  created_at: string;
  updated_at: string;
}

export interface PublicFeaturedConnection {
  id: string;
  display_name: string;
  connection_type: ConnectionType;
  relationship_description: string;
  website_url: string | null;
  social_url: string | null;
  image_url: string | null;
  work_images: string[];
  linked_project_slug: string | null;
  linked_project_title: string | null;
}
