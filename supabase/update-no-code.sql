-- Run once in Supabase -> SQL Editor. Removes the access-code step: signing up with Google is enough.
-- Admin block / restore and the 15-day inactivity pause still work.

-- 1. New sign-ups are active straight away.
alter table public.profiles alter column status set default 'active';

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, status, access_started_at)
  values (new.id, lower(new.email),
          coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
          coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
          'active', now())
  on conflict (id) do nothing;
  return new;
end $$;

-- 2. Everyone who signed in before but never entered a code gets access now.
update public.profiles set status = 'active', access_started_at = coalesce(access_started_at, now()) where status = 'pending';

-- 3. Block / restore only (revoke needed codes, so it is gone). Restoring restarts the 15-day clock.
create or replace function public.admin_set_status(p_user uuid, p_action text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles p join public.admins a on a.email = p.email where p.id = p_user) then
    raise exception 'cannot change an admin' using errcode = '22023';
  end if;
  if p_action = 'block' then
    update public.profiles set status = 'blocked', blocked_reason = 'admin' where id = p_user;
  elsif p_action = 'restore' then
    update public.profiles set status = 'active', blocked_reason = null, access_started_at = now() where id = p_user;
  else
    raise exception 'bad action' using errcode = '22023';
  end if;
end $$;

-- 4. The code machinery is no longer used.
drop function if exists public.redeem_code(text);
drop function if exists public.admin_generate_code();
drop function if exists public.admin_list_codes();
