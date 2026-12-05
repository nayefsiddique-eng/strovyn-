-- ============================================================================
-- STROVYN — COMMUNITY SPOTLIGHT ("People Behind Great Work.")
-- Additive fields for social_url and work_images
-- ============================================================================

ALTER TABLE public.featured_connections
  ADD COLUMN IF NOT EXISTS social_url TEXT,
  ADD COLUMN IF NOT EXISTS work_images JSONB NOT NULL DEFAULT '[]'::jsonb;
