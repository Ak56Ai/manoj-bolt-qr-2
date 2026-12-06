/*
# Fix share-token generation to use extensions schema

1. Plain-English summary
pgcrypto (which provides `gen_random_bytes`) is installed in the `extensions`
schema, but `create_share_token` pins its search path to `public`, so the
function could not find the generator. This migration re-creates the function
with a schema-qualified call (`extensions.gen_random_bytes`). No other change.

2. Changes
- Recreate `public.create_share_token(text, int)` with qualified token generation.
- Grants unchanged: authenticated only.
*/

CREATE OR REPLACE FUNCTION public.create_share_token(p_level text, p_ttl_minutes int DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_max_minutes int;
  v_default_minutes int;
  v_ttl int;
  v_token text;
  v_expires timestamptz;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to create a share link';
  END IF;

  IF p_level NOT IN ('contact', 'short_bio', 'full_resume') THEN
    RAISE EXCEPTION 'Invalid share level';
  END IF;

  v_max_minutes := CASE p_level
    WHEN 'contact' THEN 43200    -- 30 days
    WHEN 'short_bio' THEN 1440   -- 24 hours
    WHEN 'full_resume' THEN 1440 -- 24 hours
  END;

  v_default_minutes := CASE p_level
    WHEN 'contact' THEN 1440     -- 1 day
    WHEN 'short_bio' THEN 15     -- 15 minutes
    WHEN 'full_resume' THEN 15   -- 15 minutes
  END;

  v_ttl := COALESCE(p_ttl_minutes, v_default_minutes);

  IF v_ttl < 1 OR v_ttl > v_max_minutes THEN
    RAISE EXCEPTION 'Invalid expiry duration';
  END IF;

  IF (
    SELECT count(*)
    FROM share_tokens
    WHERE user_id = v_user AND created_at > now() - interval '1 hour'
  ) >= 30 THEN
    RAISE EXCEPTION 'Too many share links created. Please wait before trying again.';
  END IF;

  v_expires := now() + make_interval(mins => v_ttl);
  v_token := encode(extensions.gen_random_bytes(24), 'hex');

  INSERT INTO share_tokens (token, user_id, level, expires_at)
  VALUES (v_token, v_user, p_level, v_expires);

  RETURN jsonb_build_object('token', v_token, 'expires_at', v_expires);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_share_token(text, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_share_token(text, int) TO authenticated;
