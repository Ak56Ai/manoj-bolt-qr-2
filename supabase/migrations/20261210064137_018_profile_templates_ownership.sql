/*
# Purchased templates (ownership) table

1. New Tables
- `profile_templates`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users, cascade delete)
  - `template_id` (uuid, not null, references templates, cascade delete)
  - `purchased_at` (timestamptz, defaults to now())
  - unique constraint on (user_id, template_id) so a purchase is recorded once.

2. Security
- RLS enabled. Policies are owner-scoped to `authenticated`:
  - SELECT own rows, INSERT own rows, DELETE own rows (owner may re-record a purchase).
  - UPDATE is not permitted (purchases are immutable records; re-purchase = delete + insert).
- Grants: SELECT/INSERT/DELETE to `authenticated`; service_role retains full access.

3. Notes
- The checkout flow records a row here after successful payment, unlocking premium templates.
- Free templates are implicitly owned (the app treats is_premium=false as free), so only
  paid purchases need rows here.
*/

CREATE TABLE IF NOT EXISTS public.profile_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  template_id uuid NOT NULL REFERENCES public.templates(id) ON DELETE CASCADE,
  purchased_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, template_id)
);

ALTER TABLE public.profile_templates ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON public.profile_templates TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profile_templates TO service_role;

DROP POLICY IF EXISTS "Users can read own purchased templates" ON profile_templates;
CREATE POLICY "Users can read own purchased templates"
ON profile_templates FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can record own template purchase" ON profile_templates;
CREATE POLICY "Users can record own template purchase"
ON profile_templates FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove own template purchase records" ON profile_templates;
CREATE POLICY "Users can remove own template purchase records"
ON profile_templates FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
