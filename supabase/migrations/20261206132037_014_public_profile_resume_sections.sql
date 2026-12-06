/*
# Show visible resume sections on public profiles

1. Plain-English summary
- Updates the permanent public profile RPC so a `/p/...` profile can render a complete resume instead of contact-only information.
- Education and work experience are returned only when the owner has enabled their matching visibility switches.
- Personal contact fields continue to respect their individual visibility settings.

2. Modified function
- `get_public_profile(p_public_id)` now returns:
  - profile identity, headline, photo, and selected public profile details
  - visible phone, email, address, and date of birth
  - visible social links
  - visible education entries
  - visible work experience entries
  - the selected template key
- The response level is `full_resume` so the viewer presents the correct sharing state.

3. Security
- The function remains `SECURITY DEFINER` with a fixed `search_path`.
- It remains callable by anonymous and authenticated viewers because public profile pages are intentionally public.
- No tables, columns, rows, or ownership policies are changed.
- Visibility checks remain enforced inside the database function rather than only in the browser.

4. Compatibility
- The existing function signature is preserved.
- The migration is safe to replay because it uses `CREATE OR REPLACE FUNCTION`.
*/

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

  v_result := jsonb_build_object(
    'level', 'full_resume',
    'template_key', COALESCE(v_template_key, 'classic'),
    'full_name', v_profile.full_name,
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
            'description', we.description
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

REVOKE EXECUTE ON FUNCTION public.get_public_profile(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_profile(text) TO anon, authenticated;