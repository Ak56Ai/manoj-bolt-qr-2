/*
# BioQR – Social links

## Summary
Stores the user's social media profiles that appear on their public biodata card.

## New tables
- `social_links`
  - `id` uuid pk
  - `user_id` uuid FK → auth.users (cascade)
  - `platform` text
  - `handle` text
  - `url` text (optional full URL override)
  - `visible` boolean default true
  - `sort_order` int default 0

## Security
- RLS: authenticated, owner-scoped 4 separate policies
*/

CREATE TABLE IF NOT EXISTS social_links (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  platform   text NOT NULL,
  handle     text NOT NULL DEFAULT '',
  url        text,
  visible    boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS social_links_user_id_idx ON social_links (user_id);

ALTER TABLE social_links ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON social_links TO authenticated;

DROP POLICY IF EXISTS "social_links_select_own" ON social_links;
CREATE POLICY "social_links_select_own" ON social_links FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "social_links_insert_own" ON social_links;
CREATE POLICY "social_links_insert_own" ON social_links FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "social_links_update_own" ON social_links;
CREATE POLICY "social_links_update_own" ON social_links FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "social_links_delete_own" ON social_links;
CREATE POLICY "social_links_delete_own" ON social_links FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
