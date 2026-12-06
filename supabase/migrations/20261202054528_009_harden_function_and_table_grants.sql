/*
# BioQR – Harden function and table grants

## Summary
Tightens the database permissions left by default platform grants.
Private profile data remains available only to signed-in owners, templates remain
read-only to clients, and internal trigger/helper functions cannot be called through
the public API.

## Security changes
- Revoke all anon access to private profile, social, education, and experience tables.
- Revoke client write access to the public templates catalogue.
- Revoke API EXECUTE from internal helper and trigger functions.
- Set an explicit `public` search_path on helper functions.
- Keep `get_public_profile(text)` executable by anon and authenticated because it is
  the intentional public read surface.
*/

REVOKE SELECT, INSERT, UPDATE, DELETE ON profiles, social_links, education, work_experience FROM anon;
REVOKE INSERT, UPDATE, DELETE ON templates FROM anon, authenticated;

ALTER FUNCTION generate_public_id() SET search_path = public;
ALTER FUNCTION set_updated_at() SET search_path = public;
ALTER FUNCTION enforce_work_experience_limit() SET search_path = public;
ALTER FUNCTION handle_new_user() SET search_path = public;

REVOKE EXECUTE ON FUNCTION generate_public_id() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION set_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION enforce_work_experience_limit() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION handle_new_user() FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION get_public_profile(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_public_profile(text) TO anon, authenticated;
