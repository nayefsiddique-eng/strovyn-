-- ============================================================================
-- STROVYN — FEATURED CONNECTIONS ("People & Partners We Value")
-- Additive, idempotent, staging-safe migration
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.featured_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name TEXT NOT NULL,
  connection_type TEXT NOT NULL
    CHECK (connection_type IN ('Builder', 'Architect', 'Supplier', 'Collaborator', 'Professional', 'Other')),
  relationship_description TEXT NOT NULL,
  website_url TEXT,
  image_url TEXT,
  image_storage_path TEXT,
  linked_project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published', 'archived')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  publish_at TIMESTAMPTZ,
  unpublish_at TIMESTAMPTZ,
  approval_confirmed BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.staff_users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.staff_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS featured_connections_public_idx
  ON public.featured_connections (status, sort_order, created_at DESC);

CREATE TABLE IF NOT EXISTS public.featured_connections_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID REFERENCES public.featured_connections(id) ON DELETE CASCADE,
  actor_staff_id UUID REFERENCES public.staff_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS featured_connections_audit_idx
  ON public.featured_connections_audit_log (connection_id, created_at DESC);

-- Touch updated_at automatically
CREATE OR REPLACE FUNCTION public.featured_connections_touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_featured_connections_touch_updated_at ON public.featured_connections;
CREATE TRIGGER trg_featured_connections_touch_updated_at
  BEFORE UPDATE ON public.featured_connections
  FOR EACH ROW
  EXECUTE FUNCTION public.featured_connections_touch_updated_at();

-- Strict RLS & Privilege Isolation (all public reads and admin writes go through verified server routes)
REVOKE ALL ON TABLE public.featured_connections FROM anon, authenticated;
REVOKE ALL ON TABLE public.featured_connections_audit_log FROM anon, authenticated;

ALTER TABLE public.featured_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_connections_audit_log ENABLE ROW LEVEL SECURITY;
