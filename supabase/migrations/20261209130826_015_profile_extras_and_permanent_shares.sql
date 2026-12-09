/*
# Profile extras, work highlights, and permanent share links

1. Modified Tables
- `profiles`
  - `father_name` (text, nullable): the user's father's name, shown on biodata/resume.
  - `pin_code` (text, nullable): postal / PIN code of the user's area, shown with address.
- `work_experience`
  - `highlights` (jsonb, nullable): array of short key-role achievement lines shown under the description.
- `share_tokens`
  - `is_permanent` (boolean, not null, default false): when true the share link never expires.

2. Security
- No RLS changes: existing owner-scoped policies on these tables continue to apply.
- New columns inherit existing table grants; profiles/work_experience writes remain restricted to the owner.
- `share_tokens` UPDATE already owner-scoped; new column is written through the same policy.

3. Notes
- All columns are additive and nullable/defaulted — no data is lost or changed.
- Existing share rows default to `is_permanent = false`, keeping current expiry behavior.
*/

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS father_name text,
  ADD COLUMN IF NOT EXISTS pin_code text;

ALTER TABLE public.work_experience
  ADD COLUMN IF NOT EXISTS highlights jsonb;

ALTER TABLE public.share_tokens
  ADD COLUMN IF NOT EXISTS is_permanent boolean NOT NULL DEFAULT false;
