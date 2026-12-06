/*
# BioQR – get_public_profile function

## Summary
SECURITY DEFINER RPC that returns a user's complete public biodata as JSON,
respecting the `visibility` column and `is_active` flag.

Returns NULL when the profile is inactive or when the public_id does not exist.
Only social links with `visible = true` are included.
Visibility keys from the profile control which personal fields appear.

## Security
- SECURITY DEFINER bypasses RLS so anon callers can read profile data
  without exposing the table directly
- EXECUTE granted to anon + authenticated
- REVOKE from PUBLIC first to clear the implicit grant
*/

CREATE OR REPLACE FUNCTION get_public_profile(p_public_id text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_profile  profiles%ROWTYPE;
  v_result   jsonb;
BEGIN
  SELECT * INTO v_profile
  FROM profiles
  WHERE public_id = p_public_id;

  IF NOT FOUND OR NOT v_profile.is_active THEN
    RETURN NULL;
  END IF;

  v_result := jsonb_build_object(
    'id',            v_profile.id,
    'public_id',     v_profile.public_id,
    'full_name',     v_profile.full_name,
    'headline',      v_profile.headline,
    'about',         v_profile.about,
    'business_name', v_profile.business_name,
    'website',       v_profile.website,
    'city',          v_profile.city,
    'country',       v_profile.country,
    'photo_url',     v_profile.photo_url,
    'template_id',   v_profile.template_id
  );

  -- Conditionally include visibility-gated fields
  IF (v_profile.visibility->>'phone')::boolean THEN
    v_result := v_result || jsonb_build_object('phone', v_profile.phone);
  END IF;

  IF (v_profile.visibility->>'email')::boolean THEN
    v_result := v_result || jsonb_build_object('email', v_profile.email);
  END IF;

  IF (v_profile.visibility->>'address')::boolean THEN
    v_result := v_result || jsonb_build_object('address', v_profile.address);
  END IF;

  IF (v_profile.visibility->>'date_of_birth')::boolean THEN
    v_result := v_result || jsonb_build_object('date_of_birth', v_profile.date_of_birth);
  END IF;

  -- Social links (only visible ones)
  v_result := v_result || jsonb_build_object(
    'social_links',
    COALESCE(
      (SELECT jsonb_agg(
        jsonb_build_object('platform', sl.platform, 'handle', sl.handle, 'url', sl.url)
        ORDER BY sl.sort_order
      )
      FROM social_links sl
      WHERE sl.user_id = v_profile.user_id AND sl.visible = true),
      '[]'::jsonb
    )
  );

  -- Education (if visibility allows)
  IF (v_profile.visibility->>'education')::boolean THEN
    v_result := v_result || jsonb_build_object(
      'education',
      COALESCE(
        (SELECT jsonb_agg(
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
        WHERE e.user_id = v_profile.user_id),
        '[]'::jsonb
      )
    );
  END IF;

  -- Work experience (if visibility allows)
  IF (v_profile.visibility->>'experience')::boolean THEN
    v_result := v_result || jsonb_build_object(
      'work_experience',
      COALESCE(
        (SELECT jsonb_agg(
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
        WHERE we.user_id = v_profile.user_id),
        '[]'::jsonb
      )
    );
  END IF;

  RETURN v_result;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_public_profile(text) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION get_public_profile(text) TO anon, authenticated;
