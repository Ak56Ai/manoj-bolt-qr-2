/*
# BioQR – Templates

## Summary
A catalogue of card design templates users can select for their biodata page.
Templates are intentionally public (all roles may read them).
Seed rows are inserted for 3 free and 2 premium templates.

## New tables
- `templates`
  - `id` uuid pk
  - `key` text UNIQUE (e.g. "classic")
  - `name` text
  - `description` text
  - `preview_image_url` text
  - `is_premium` boolean default false
  - `price` numeric default 0
  - `is_active` boolean default true

## Security
- RLS enabled; everyone (anon + authenticated) may SELECT
- No INSERT/UPDATE/DELETE exposed to any client role
*/

CREATE TABLE IF NOT EXISTS templates (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key               text UNIQUE NOT NULL,
  name              text NOT NULL,
  description       text,
  preview_image_url text,
  is_premium        boolean NOT NULL DEFAULT false,
  price             numeric NOT NULL DEFAULT 0,
  is_active         boolean NOT NULL DEFAULT true
);

ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON templates TO anon, authenticated;

DROP POLICY IF EXISTS "templates_public_read" ON templates;
CREATE POLICY "templates_public_read" ON templates FOR SELECT
  TO anon, authenticated USING (is_active = true);

-- Seed data: free templates
INSERT INTO templates (key, name, description, is_premium, price, is_active)
VALUES
  ('classic',  'Classic',  'Clean and professional layout with a traditional feel.',          false, 0, true),
  ('modern',   'Modern',   'Bold typography and contemporary grid for a fresh impression.',   false, 0, true),
  ('minimal',  'Minimal',  'Whitespace-driven, distraction-free card for focused readers.',   false, 0, true),
  ('executive','Executive','Sophisticated dark-accent card built for senior professionals.',  true,  4.99, true),
  ('creative', 'Creative', 'Vibrant layout with personality for designers and creators.',     true,  4.99, true)
ON CONFLICT (key) DO NOTHING;
