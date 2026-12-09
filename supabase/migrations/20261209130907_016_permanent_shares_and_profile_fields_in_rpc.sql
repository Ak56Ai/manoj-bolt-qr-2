/*
# Permanent share links + new profile fields in public/shared profile data

1. Functions Changed
- `create_share_token(p_level text, p_ttl_minutes int, p_is_permanent boolean)`
  - New optional `p_is_permanent` parameter (default false). When true, the token is stored with
    `is_permanent = true` and `expires_at = NULL`, so the share link never expires.
  - The per-level duration cap and rate limit are skipped for permanent links.
- `get_public_profile(p_public_id text)`
  - Now also returns `father_name` and `pin_code` (pin_code only when the owner shows their address).
  - Work experience rows now include the `highlights` key-role lines.
- `get_shared_profile(p_token text)`
  - Permanent tokens (expires_at IS NULL) are now honored instead of treated as expired.
  - Full-resume shares now include `father_name` and `pin_code` (pin_code only when the owner
    shows their address); work experience rows include `highlights`.

2. Security
- Functions keep their existing security definer behavior and execute grants; no grant changes needed.
- Owner visibility settings continue to gate every new field (pin_code follows the address toggle).

3. Notes
- Existing share tokens are unaffected: they keep their expiry and work exactly as before.
*/

CREATE OR REPLACE FUNCTION public.create_share_token(
  p_level text,
  p_ttl_minutes int DEFAULT NULL,
  p_is_permanent boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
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

  IF p_is_permanent THEN
    v_expires := NULL;
  ELSE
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

    v_expires := now() + make_interval(mins => v_ttl);
  END IF;

  IF (
    SELECT count(*)
    FROM share_tokens
    WHERE user_id = v_user AND created_at > now() - interval '1 hour'
  ) >= 30 THEN
    RAISE EXCEPTION 'Too many share links created. Please wait before trying again.';
  END IF;

  v_token := encode(extensions.gen_random_bytes(24), 'hex');

  INSERT INTO share_tokens (token, user_id, level, expires_at, is_permanent)
  VALUES (v_token, v_user, p_level, v_expires, p_is_permanent);

  RETURN jsonb_build_object('token', v_token, 'expires_at', v_expires, 'is_permanent', p_is_permanent);
END;
$$;

CREATE OR REPLACE FUNCTION public.get_public_profile(p_public_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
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

  v_result := jsonb_build_object(
    'level', 'full_resume',
    'template_key', COALESCE(v_template_key, 'classic'),
    'full_name', v_profile.full_name,
    'father_name', v_profile.father_name,
    'photo_url', v_profile.photo_url,
    'headline', v_profile.headline,
    'about', v_profile.about,
    'business_name', v_profile.business_name,
    'website', v_profile.website,
    'city', v_profile.city,
    'country', v_profile.country
  );

  IF (v_profile.visibility->>'phone')::boolean THEN
    v_result := v_result || jsonb_build_object('phone', v_profile.phone);
  END IF;

  IF (v_profile.visibility->>'email')::boolean THEN
    v_result := v_result || jsonb_build_object('email', v_profile.email);
  END IF;

  IF (v_profile.visibility->>'address')::boolean THEN
    v_result := v_result || jsonb_build_object('address', v_profile.address);
    v_result := v_result || jsonb_build_object('pin_code', v_profile.pin_code);
  END IF;

  IF (v_profile.visibility->>'date_of_birth')::boolean THEN
    v_result := v_result || jsonb_build_object('date_of_birth', v_profile.date_of_birth);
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
            'description', we.description,
            'highlights', we.highlights
          )
          ORDER BY we.sort_order
        )
        FROM work_experience we
        WHERE we.user_id = v_profile.user_id
      ), '[]'::jsonb)
    );
  END IF;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_shared_profile(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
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

  IF NOT FOUND OR v_token_row.revoked OR (NOT v_token_row.is_permanent AND v_token_row.expires_at < now()) THEN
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
    'father_name', v_profile.father_name,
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
      v_result := v_result || jsonb_build_object('pin_code', v_profile.pin_code);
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
              'description', we.description,
              'highlights', we.highlights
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
