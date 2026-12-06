/*
# BioQR – Work Experience

## Summary
Stores career history shown on the user's biodata card.
A per-user limit of 15 rows is enforced by a BEFORE INSERT trigger.

## New tables
- `work_experience`
  - `id` uuid pk
  - `user_id` uuid FK → auth.users
  - `company` text
  - `role` text
  - `location` text
  - `start_date` date
  - `end_date` date nullable
  - `is_current` boolean
  - `description` text
  - `sort_order` int

## Security
- RLS: authenticated, owner-scoped 4 separate policies
*/

CREATE TABLE IF NOT EXISTS work_experience (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  company     text NOT NULL DEFAULT '',
  role        text NOT NULL DEFAULT '',
  location    text,
  start_date  date,
  end_date    date,
  is_current  boolean NOT NULL DEFAULT false,
  description text,
  sort_order  int NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS work_experience_user_id_idx ON work_experience (user_id);

-- Enforce max 15 rows per user
CREATE OR REPLACE FUNCTION enforce_work_experience_limit()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF (SELECT COUNT(*) FROM work_experience WHERE user_id = NEW.user_id) >= 15 THEN
    RAISE EXCEPTION 'Maximum of 15 work experience entries allowed per user';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS work_experience_limit ON work_experience;
CREATE TRIGGER work_experience_limit
  BEFORE INSERT ON work_experience
  FOR EACH ROW EXECUTE FUNCTION enforce_work_experience_limit();

ALTER TABLE work_experience ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON work_experience TO authenticated;

DROP POLICY IF EXISTS "work_experience_select_own" ON work_experience;
CREATE POLICY "work_experience_select_own" ON work_experience FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "work_experience_insert_own" ON work_experience;
CREATE POLICY "work_experience_insert_own" ON work_experience FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "work_experience_update_own" ON work_experience;
CREATE POLICY "work_experience_update_own" ON work_experience FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "work_experience_delete_own" ON work_experience;
CREATE POLICY "work_experience_delete_own" ON work_experience FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
