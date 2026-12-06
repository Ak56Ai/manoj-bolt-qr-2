/*
# BioQR – Profile table

## Summary
Creates the core `profiles` table that holds a user's public biodata card.
Every authenticated user has exactly one profile row (enforced by UNIQUE on user_id).
A database trigger auto-creates the row when a new account is created in auth.users.

## New tables
- `profiles`
  - `id` uuid pk
  - `user_id` uuid UNIQUE FK → auth.users (cascade delete)
  - `public_id` text UNIQUE – 8-char random slug used in shareable URLs (auto-generated)
  - `full_name`, `phone`, `email`, `photo_url`, `headline`, `about`
  - `business_name`, `website`, `address`, `city`, `country`
  - `date_of_birth` nullable
  - `template_id` nullable – FK → templates(id)
  - `visibility` jsonb – which fields are shown on the public profile card
  - `is_active` boolean default true
  - `created_at`, `updated_at`

## Security
- RLS enabled; 4 separate policies (SELECT, INSERT, UPDATE, DELETE) → authenticated role, ownership via auth.uid() = user_id
- GRANTs to `authenticated`
- `auto_create_profile` trigger runs AFTER INSERT ON auth.users to seed a profile row
*/

-- Generate a unique 8-char public_id
CREATE OR REPLACE FUNCTION generate_public_id() RETURNS text
LANGUAGE plpgsql
AS $$
DECLARE
  chars text := 'abcdefghijklmnopqrstuvwxyz0123456789';
  result text := '';
  i int;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  RETURN result;
END;
$$;

CREATE TABLE IF NOT EXISTS profiles (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid UNIQUE NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  public_id     text UNIQUE NOT NULL DEFAULT generate_public_id(),
  full_name     text,
  phone         text,
  email         text,
  photo_url     text,
  headline      text,
  about         text,
  business_name text,
  website       text,
  address       text,
  city          text,
  country       text,
  date_of_birth date,
  template_id   uuid,
  visibility    jsonb NOT NULL DEFAULT '{"phone":true,"email":true,"address":false,"date_of_birth":false,"education":true,"experience":true}'::jsonb,
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Keep updated_at current
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Auto-create a profile row when a new auth user is created
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  pid text;
BEGIN
  LOOP
    pid := generate_public_id();
    BEGIN
      INSERT INTO public.profiles (user_id, public_id, email)
      VALUES (NEW.id, pid, NEW.email);
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      -- retry if public_id collision
    END;
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "profiles_delete_own" ON profiles;
CREATE POLICY "profiles_delete_own" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
