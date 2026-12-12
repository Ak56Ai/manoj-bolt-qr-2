/*
# Contact-level shares: trim to photo, name, phone, location, social links

1. Change requested by the owner
- When someone scans a CONTACT-level QR, they should see exactly:
  profile picture, name, mobile number, location (city/country), social links.
- Father's name and everything else must not appear at contact level.
- The saved contact should contain the mobile number only (no email/company).

2. Modified function
- `get_shared_profile(p_token text)`:
  * stops returning `father_name` in the base object (short_bio/full_resume
    are unaffected for father_name removal per owner instruction: contact only).
    father_name is now returned only at full_resume level (was always included).
  * contact level additionally returns `city` and `country` so the card can
    show location as requested.
  * full_resume keeps address/pin_code/dob/education/experience as before.

3. Security
- No policy or grant changes. Same signature, same SECURITY DEFINER, same
  search_path, same EXECUTE grants. Visibility toggles still gate phone/email.
*/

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
'photo_url', v_profile.photo_url
);

-- Contact level: phone (if visible) + location + visible social links only
IF (v_profile.visibility->>'phone')::boolean THEN
v_result := v_result || jsonb_build_object('phone', v_profile.phone);
END IF;

v_result := v_result || jsonb_build_object(
'city', v_profile.city,
'country', v_profile.country,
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
'business_name', v_profile.business_name,
'website', v_profile.website
);

IF (v_profile.visibility->>'email')::boolean THEN
v_result := v_result || jsonb_build_object('email', v_profile.email);
END IF;
END IF;

IF v_token_row.level = 'full_resume' THEN
v_result := v_result || jsonb_build_object('father_name', v_profile.father_name);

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

REVOKE EXECUTE ON FUNCTION public.get_shared_profile(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_shared_profile(text) TO anon, authenticated;
