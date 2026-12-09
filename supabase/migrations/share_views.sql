-- BioQR share insights: who viewed each QR and when.
-- Run this ONCE in Supabase Dashboard -> SQL Editor -> New query -> Run.
-- Safe to run again.

create table if not exists public.share_views (
  id uuid primary key default gen_random_uuid(),
  token text not null,
  owner_id uuid not null,
  viewer_id uuid,
  viewer_name text,
  viewed_at timestamptz not null default now()
);

create index if not exists share_views_owner_idx on public.share_views (owner_id, viewed_at desc);
create index if not exists share_views_token_idx on public.share_views (token);

alter table public.share_views enable row level security;

drop policy if exists "Owners can read views of their QR codes" on public.share_views;
create policy "Owners can read views of their QR codes"
  on public.share_views for select
  using (owner_id = auth.uid());

-- Called by the mobile app (and optionally the website) after a QR is opened.
create or replace function public.log_share_view(p_token text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_owner uuid;
  v_name text;
begin
  select user_id into v_owner
  from public.share_tokens
  where token = p_token and revoked = false and expires_at > now();

  if v_owner is null then
    return;
  end if;

  -- Do not count the owner looking at their own QR.
  if auth.uid() is not null and auth.uid() = v_owner then
    return;
  end if;

  if auth.uid() is not null then
    select nullif(trim(full_name), '') into v_name from public.profiles where user_id = auth.uid();
    if v_name is null then
      select email into v_name from auth.users where id = auth.uid();
    end if;
  end if;

  insert into public.share_views (token, owner_id, viewer_id, viewer_name)
  values (p_token, v_owner, auth.uid(), coalesce(v_name, 'Website visitor'));
end;
$$;

grant execute on function public.log_share_view(text) to anon, authenticated;
