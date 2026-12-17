-- Run ONCE in Supabase -> SQL Editor. Fixes "sign up -> loading -> back to sign up".
-- Cause: a new Google sign-in had no profile row, or one still marked "pending" (old access-code step),
-- so the server kept sending the person back to /signup. This repairs existing users and makes it self-healing.

alter table public.profiles add column if not exists restricted_until timestamptz;
alter table public.profiles alter column status set default 'active';

-- 1. New sign-ups get a profile that is active straight away.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, status, access_started_at)
  values (new.id, lower(coalesce(new.email, '')),
          coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
          coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
          'active', now())
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Repair everyone already stuck: missing profiles are created, "pending" becomes active.
insert into public.profiles (id, email, full_name, avatar_url, status, access_started_at)
select u.id, lower(coalesce(u.email, '')),
       coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
       coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
       'active', now()
  from auth.users u
 where not exists (select 1 from public.profiles p where p.id = u.id);

update public.profiles set status = 'active', access_started_at = coalesce(access_started_at, now()) where status = 'pending';

-- 3. The access check now repairs a missing/pending profile by itself.
create or replace function public.my_access_state() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_status text; v_reason text; v_until timestamptz;
begin
  if v_uid is null then return jsonb_build_object('state', 'anonymous'); end if;
  -- Self-heal: a signed-in user always gets a profile, and "pending" (the old access-code step) no longer exists.
  if not exists (select 1 from public.profiles where id = v_uid) then
    insert into public.profiles (id, email, full_name, avatar_url, status, access_started_at)
    select u.id, lower(coalesce(u.email, '')),
           coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name'),
           coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
           'active', now()
      from auth.users u where u.id = v_uid
    on conflict (id) do nothing;
  end if;
  update public.profiles set status = 'active', access_started_at = coalesce(access_started_at, now())
   where id = v_uid and status = 'pending';
  if public.is_admin() then return jsonb_build_object('state', 'admin'); end if;
  perform public.block_inactive(v_uid);
  select status, blocked_reason, restricted_until into v_status, v_reason, v_until from public.profiles where id = v_uid;
  if not found then return jsonb_build_object('state', 'pending'); end if;
  if v_status = 'active' and v_until is not null and v_until > now() then
    return jsonb_build_object('state', 'blocked', 'reason', 'integrity', 'until', v_until);
  end if;
  return jsonb_build_object('state', v_status, 'reason', v_reason);
end $$;

revoke all on function public.my_access_state() from public, anon;
grant execute on function public.my_access_state() to authenticated;
