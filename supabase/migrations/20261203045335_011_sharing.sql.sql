/*
# Time-limited sharing tokens (modules/sharing)

1. Plain-English summary
Introduces expiring, revocable share links. A signed-in user can mint a token
for one of three sharing levels (contact / short_bio / full_resume), each with
its own maximum lifetime. Anyone holding the token URL can read ONLY the data
that level allows, always filtered by the owner's visibility toggles. The
permanent /p/:publicId link is downgraded to contact-level data.

2. New table: `share_tokens`
- `id` (uuid, pk, default gen_random_uuid())
- `token` (text, unique, not null) - random URL-safe 48-hex-char string
- `user_id` (uuid, not null, default auth.uid(), FK -> auth.users on delete cascade)
- `level` (text, not null, check in 'contact'|'short_bio'|'full_resume')
- `expires_at` (timestamptz, not null)
- `revoked` (boolean, default false)
- `view_count` (integer, default 0)
- `created_at` (timestamptz, default now())
Index on token for lookups (unique index) and on (user_id, created_at) for the rate limit.

3. New functions (SECURITY DEFINER, fixed search_path = public)
- `create_share_token(p_level text, p_ttl_minutes int)` -> jsonb {token, expires_at}
  * authenticated callers only; level must be one of the three
  * max TTL: contact 43200 min (30 days), short_bio 1440 (24 h), full_resume 1440 (24 h)
  * default TTL when null: full_resume 15 min, contact 1440, short_bio 15
  * rate limit: max 30 tokens per rolling hour per user
  * EXECUTE granted to authenticated only
- `get_shared_profile(p_token text)` -> jsonb or NULL
  * public (anon + authenticated); returns NULL for missing/expired/revoked
    tokens or inactive profiles, otherwise increments view_count and returns
    level-filtered JSON (visibility toggles always applied on top);
    includes `level` and `template_key`; never exposes ids or user_id

4. Changed function
- `get_public_profile(p_public_id)` rewritten to return CONTACT level only:
  full_name, photo_url, headline, phone (if visible), visible social links,
  template_key. Same signature and grants as before.

5. Security
- RLS enabled on share_tokens; policies: authenticated SELECT/UPDATE/DELETE own
  rows only; no anon policy and no INSERT policy (inserts happen only inside
  create_share_token); INSERT grant revoked from all roles.
- create_share_token EXECUTE revoked from PUBLIC/anon, granted to authenticated.
- get_shared_profile EXECUTE granted to anon + authenticated.
*/

CREATE TABLE IF NOT EXISTS public.share_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text UNIQUE NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  level text NOT NULL CHECK (level IN ('contact', 'short_bio', 'full_resume')),
  expires_at timestamptz NOT NULL,
  revoked boolean NOT NULL DEFAULT false,
  view_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS share_tokens_user_created_idx ON public.share_tokens (user_id, created_at DESC);

ALTER TABLE public.share_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own share tokens" ON public.share_tokens;
CREATE POLICY "Users can view own share tokens"
ON public.share_tokens FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can revoke own share tokens" ON public.share_tokens;
CREATE POLICY "Users can revoke own share tokens"
ON public.share_tokens FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own share tokens" ON public.share_tokens;
CREATE POLICY "Users can delete own share tokens"
ON public.share_tokens FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

REVOKE ALL ON public.share_tokens FROM anon;
REVOKE INSERT ON public.share_tokens FROM authenticated;
GRANT SELECT, UPDATE, DELETE ON public.share_tokens TO authenticated;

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
  v_token := encode(gen_random_bytes(24), 'hex');

  INSERT INTO share_tokens (token, user_id, level, expires_at)
  VALUES (v_token, v_user, p_level, v_expires);

  RETURN jsonb_build_object('token', v_token, 'expires_at', v_expires);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_share_token(text, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_share_token(text, int) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_shared_profile(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_token_row share_tokens%ROWTYPE;
  v_profile profiles%ROWTYPE;
  v_template_key text;
  v_result jsonb;
BEGIN
  SELECT * INTO v_token_row
  FROM share_tokens
  WHERE token = p_token;

  IF NOT FOUND OR v_token_row.revoked OR v_token_row.expires_at < now() THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_profile
  FROM profiles
  WHERE user_id = v_token_row.user_id;

  IF NOT FOUND OR NOT v_profile.is_active THEN
    RETURN NULL;
  END IF;

  UPDATE share_tokens
  SET view_count = view_count + 1
  WHERE id = v_token_row.id;

  SELECT t.key INTO v_template_key
  FROM templates t
  WHERE t.id = v_profile.template_id AND t.is_active = true;

  v_result := jsonb_build_object(
    'level', v_token_row.level,
    'template_key', COALESCE(v_template_key, 'classic'),
    'full_name', v_profile.full_name,
    'photo_url', v_profile.photo_url
  );

  -- Contact level: phone + visible social links (visibility always applies)
  IF (v_profile.visibility->>'phone')::boolean THEN
    v_result := v_result || jsonb_build_object('phone', v_profile.phone);
  END IF;

  v_result := v_result || jsonb_build_object(
    'social_links',
    COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object('platform', sl.platform, 'handle', sl.handle)
        ORDER BY sl.sort_order
      )
      FROM social_links sl
      WHERE sl.user_id = v_profile.user_id AND sl.visible = true
    ), '[]'::jsonb)
  );

  IF v_token_row.level IN ('short_bio', 'full_resume') THEN
    v_result := v_result || jsonb_build_object(
      'headline', v_profile.headline,
      'about', v_profile.about,
      'city', v_profile.city,
      'country', v_profile.country,
      'business_name', v_profile.business_name,
      'website', v_profile.website
    );

    IF (v_profile.visibility->>'email')::boolean THEN
      v_result := v_result || jsonb_build_object('email', v_profile.email);
    END IF;
  END IF;

  IF v_token_row.level = 'full_resume' THEN
    IF (v_profile.visibility->>'address')::boolean THEN
      v_result := v_result || jsonb_build_object('address', v_profile.address);
    END IF;

    IF (v_profile.visibility->>'date_of_birth')::boolean THEN
      v_result := v_result || jsonb_build_object('date_of_birth', v_profile.date_of_birth);
    END IF;

    IF (v_profile.visibility->>'education')::boolean THEN
      v_result := v_result || jsonb_build_object(
        'education',
        COALESCE((
          SELECT jsonb_agg(
            jsonb_build_object(
              'level', e.level,
              'institution', e.institution,
              'board_or_university', e.board_or_university,
              'field_of_study', e.field_of_study,
              'year_of_passing', e.year_of_passing,
              'grade_or_percentage', e.grade_or_percentage
            )
            ORDER BY e.sort_order
          )
          FROM education e
          WHERE e.user_id = v_profile.user_id
        ), '[]'::jsonb)
      );
    END IF;

    IF (v_profile.visibility->>'experience')::boolean THEN
      v_result := v_result || jsonb_build_object(
        'work_experience',
        COALESCE((
          SELECT jsonb_agg(
            jsonb_build_object(
              'company', we.company,
              'role', we.role,
              'location', we.location,
              'start_date', we.start_date,
              'end_date', we.end_date,
              'is_current', we.is_current,
              'description', we.description
            )
            ORDER BY we.sort_order
          )
          FROM work_experience we
          WHERE we.user_id = v_profile.user_id
        ), '[]'::jsonb)
      );
    END IF;
  END IF;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_shared_profile(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_public_profile(p_public_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile profiles%ROWTYPE;
  v_template_key text;
  v_result jsonb;
BEGIN
  SELECT * INTO v_profile
  FROM profiles
  WHERE public_id = p_public_id;

  IF NOT FOUND OR NOT v_profile.is_active THEN
    RETURN NULL;
  END IF;

  SELECT t.key INTO v_template_key
  FROM templates t
  WHERE t.id = v_profile.template_id AND t.is_active = true;

  -- Permanent link = CONTACT level only (casual sharing)
  v_result := jsonb_build_object(
    'level', 'contact',
    'template_key', COALESCE(v_template_key, 'classic'),
    'full_name', v_profile.full_name,
    'photo_url', v_profile.photo_url,
    'headline', v_profile.headline
  );

  IF (v_profile.visibility->>'phone')::boolean THEN
    v_result := v_result || jsonb_build_object('phone', v_profile.phone);
  END IF;

  v_result := v_result || jsonb_build_object(
    'social_links',
    COALESCE((
      SELECT jsonb_agg(
        jsonb_build_object('platform', sl.platform, 'handle', sl.handle)
        ORDER BY sl.sort_order
      )
      FROM social_links sl
      WHERE sl.user_id = v_profile.user_id AND sl.visible = true
    ), '[]'::jsonb)
  );

  RETURN v_result;
END;
$$;
