-- ============================================================================
-- STROVYN 2.0 — REAL LEAD PIPELINE WORKFLOW & QUOTE SOURCE TRACKING
-- Migration: Additive, idempotent, preserves all existing enquiry records
-- ============================================================================

-- 1. Drop old status constraint before normalizing legacy status values
ALTER TABLE public.quote_requests
  DROP CONSTRAINT IF EXISTS quote_requests_status_check;

-- 2. Map legacy quote statuses onto the 6-stage pipeline without losing records
UPDATE public.quote_requests
SET status = CASE status
  WHEN 'pending' THEN 'new'
  WHEN 'reviewed' THEN 'contacted'
  WHEN 'closed' THEN 'lost'
  ELSE status
END
WHERE status IN ('pending', 'reviewed', 'closed');

-- 3. Enforce the 6-stage pipeline status values and default to 'new'
ALTER TABLE public.quote_requests
  ADD CONSTRAINT quote_requests_status_check
  CHECK (status IN ('new', 'contacted', 'site_visit', 'quoted', 'won', 'lost'));

ALTER TABLE public.quote_requests
  ALTER COLUMN status SET DEFAULT 'new';

-- 4. Add Lead Pipeline & Quote Source Tracking columns
ALTER TABLE public.quote_requests
  ADD COLUMN IF NOT EXISTS assigned_staff_id UUID REFERENCES public.staff_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS follow_up_date DATE,
  ADD COLUMN IF NOT EXISTS lead_source TEXT,
  ADD COLUMN IF NOT EXISTS site_visit_requested BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS preferred_visit_date DATE;

-- 5. Pipeline filtering & follow-up index
CREATE INDEX IF NOT EXISTS quote_requests_pipeline_idx
  ON public.quote_requests (status, assigned_staff_id, follow_up_date);
