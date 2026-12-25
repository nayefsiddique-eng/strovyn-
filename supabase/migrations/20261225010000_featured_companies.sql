-- ============================================================================
-- STROVYN — FEATURED COMPANIES CAROUSEL ("Trusted Companies We've Worked With")
-- Additive, idempotent migration preserving existing data and RLS isolation.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.featured_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  website_url TEXT,
  logo_url TEXT,
  logo_storage_path TEXT,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  approval_confirmed BOOLEAN NOT NULL DEFAULT false,
  created_by UUID REFERENCES public.staff_users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.staff_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS featured_companies_public_idx
  ON public.featured_companies (is_visible, sort_order ASC, created_at ASC);

CREATE TABLE IF NOT EXISTS public.featured_companies_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.featured_companies(id) ON DELETE CASCADE,
  actor_staff_id UUID REFERENCES public.staff_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS featured_companies_audit_idx
  ON public.featured_companies_audit_log (company_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.featured_companies_touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_featured_companies_touch_updated_at ON public.featured_companies;
CREATE TRIGGER trg_featured_companies_touch_updated_at
  BEFORE UPDATE ON public.featured_companies
  FOR EACH ROW
  EXECUTE FUNCTION public.featured_companies_touch_updated_at();

-- Strict least-privilege isolation (reads/writes go through verified server routes)
REVOKE ALL ON TABLE public.featured_companies FROM anon, authenticated;
REVOKE ALL ON TABLE public.featured_companies_audit_log FROM anon, authenticated;

ALTER TABLE public.featured_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.featured_companies_audit_log ENABLE ROW LEVEL SECURITY;

-- Idempotently seed the 5 currently featured companies in their exact display order
INSERT INTO public.featured_companies (name, website_url, is_visible, sort_order, approval_confirmed)
SELECT seed.name, seed.website_url, true, seed.sort_order, true
FROM (
  VALUES
    ('Master Painters Australia', 'https://www.mpa.org.au/', 0),
    ('Architecture SA', 'https://www.architecture.com.au/', 1),
    ('Dulux Trade', 'https://www.duluxtrade.com.au/', 2),
    ('Haymes Paint', 'https://www.haymespaint.com.au/', 3),
    ('Porter''s Paints', 'https://www.porterspaints.com/', 4)
) AS seed(name, website_url, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.featured_companies);
