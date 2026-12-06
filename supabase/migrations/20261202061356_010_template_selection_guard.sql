/*
# BioQR – Free template selection guard

## Summary
Adds the database relationship between profiles and templates and prevents a profile
from selecting a premium template until a purchase flow exists.

## Modified tables
- `profiles`
  - `template_id` now references `templates(id)` so selections always point to a real template
- `templates`
  - Existing `is_premium` values are used by the guard

## Security and integrity
- A BEFORE INSERT OR UPDATE trigger rejects premium template ids with a clear database error.
- The rule is server-side and applies even when a caller bypasses the dashboard UI.
- The constraint and trigger are created idempotently.
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_template_id_fkey'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_template_id_fkey
      FOREIGN KEY (template_id) REFERENCES public.templates(id);
  END IF;
END $$;

CREATE OR REPLACE FUNCTION prevent_premium_template_selection()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.template_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.templates
    WHERE id = NEW.template_id AND is_premium = true
  ) THEN
    RAISE EXCEPTION 'Premium templates are not available yet';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_template_selection_guard ON public.profiles;
CREATE TRIGGER profiles_template_selection_guard
  BEFORE INSERT OR UPDATE OF template_id ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION prevent_premium_template_selection();

REVOKE EXECUTE ON FUNCTION prevent_premium_template_selection() FROM PUBLIC, anon, authenticated;
