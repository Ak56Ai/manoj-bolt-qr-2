/*
# Template catalog: card categories + three paid designs per card type

1. Modified Tables
- `templates`
  - `category` (text, not null, default 'full_resume'): which card the template renders.
    One of 'contact', 'short_bio', 'full_resume'. Existing rows default to 'full_resume'.

2. Data Changes
- Existing premium templates (executive, creative, aurora) are re-tagged as full_resume paid designs.
- Three new paid templates per category so the catalog has 3 free + 3 paid per card type:
  - contact:      free (classic, modern, minimal) + paid Slate, Onyx, Champagne ($2.99 each)
  - short_bio:    free (classic, modern, minimal) + paid Slate, Onyx, Champagne ($2.99 each)
  - full_resume:  free (classic, modern, minimal) + paid Executive, Creative, Aurora ($4.99 each)
  New paid rows reuse existing theme keys for rendering; per-category visual themes ship next.

3. Security
- No RLS changes; templates is a public catalog read by both apps. Existing grants apply.
- `category` is read-only to clients; purchases/selection stay guarded by existing policies.

4. Notes
- Idempotent seeding via stable `key` values; safe to re-run.
- Keys follow `{category}-{theme}` so both apps can resolve them deterministically.
*/

ALTER TABLE public.templates
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'full_resume';

UPDATE public.templates SET category = 'full_resume' WHERE category IS NULL OR category = '';

-- Re-tag existing premium themes as full_resume paid designs (already true, idempotent)
UPDATE public.templates
SET is_premium = true, price = 4.99, name = 'Executive', description = COALESCE(description, 'Bold executive resume theme')
WHERE key = 'executive';

UPDATE public.templates
SET is_premium = true, price = 4.99, name = 'Creative', description = COALESCE(description, 'Creative resume theme for portfolios')
WHERE key = 'creative';

UPDATE public.templates
SET is_premium = true, price = 4.99, name = 'Aurora', description = COALESCE(description, 'Elegant aurora resume theme')
WHERE key = 'aurora';

-- Paid contact-card themes
INSERT INTO public.templates (key, name, description, is_premium, price, is_active, category)
VALUES
  ('contact-slate', 'Slate', 'Clean slate contact card with muted grays', true, 2.99, true, 'contact'),
  ('contact-onyx', 'Onyx', 'Dark onyx contact card for a premium feel', true, 2.99, true, 'contact'),
  ('contact-champagne', 'Champagne', 'Warm champagne contact card', true, 2.99, true, 'contact')
ON CONFLICT (key) DO NOTHING;

-- Paid short-bio themes
INSERT INTO public.templates (key, name, description, is_premium, price, is_active, category)
VALUES
  ('shortbio-slate', 'Slate', 'Compact slate short-bio card', true, 2.99, true, 'short_bio'),
  ('shortbio-onyx', 'Onyx', 'Dark onyx short-bio card', true, 2.99, true, 'short_bio'),
  ('shortbio-champagne', 'Champagne', 'Warm champagne short-bio card', true, 2.99, true, 'short_bio')
ON CONFLICT (key) DO NOTHING;
