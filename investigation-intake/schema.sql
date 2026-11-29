CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_key text NOT NULL,
  submission_key uuid NOT NULL,
  description text NOT NULL CHECK (char_length(description) BETWEEN 1 AND 1500),
  expected_behavior text NOT NULL CHECK (char_length(expected_behavior) BETWEEN 1 AND 1000),
  reproduction_details text CHECK (char_length(reproduction_details) <= 1500),
  triage_category text CHECK (triage_category IN ('product', 'engineering')),
  requires_code_investigation boolean,
  reviewer_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_key, submission_key)
);

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.reports FROM anon, authenticated;
