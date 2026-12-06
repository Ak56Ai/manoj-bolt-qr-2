/*
# BioQR – Education

## Summary
Stores the user's educational qualifications shown on their biodata card.

## New tables
- `education`
  - `id` uuid pk
  - `user_id` uuid FK → auth.users
  - `level` text (10th | 12th | Diploma | Graduation | Post-Graduation | PhD | Other)
  - `institution` text
  - `board_or_university` text
  - `field_of_study` text
  - `year_of_passing` int
  - `grade_or_percentage` text
  - `sort_order` int

## Security
- RLS: authenticated, owner-scoped 4 separate policies
*/

CREATE TABLE IF NOT EXISTS education (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  level              text NOT NULL DEFAULT 'Other',
  institution        text NOT NULL DEFAULT '',
  board_or_university text,
  field_of_study     text,
  year_of_passing    int,
  grade_or_percentage text,
  sort_order         int NOT NULL DEFAULT 0,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS education_user_id_idx ON education (user_id);

ALTER TABLE education ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON education TO authenticated;

DROP POLICY IF EXISTS "education_select_own" ON education;
CREATE POLICY "education_select_own" ON education FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "education_insert_own" ON education;
CREATE POLICY "education_insert_own" ON education FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "education_update_own" ON education;
CREATE POLICY "education_update_own" ON education FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "education_delete_own" ON education;
CREATE POLICY "education_delete_own" ON education FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
