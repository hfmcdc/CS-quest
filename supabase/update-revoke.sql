-- Run once in Supabase -> SQL Editor. Adds the 'revoke' action. Existing permissions are kept.
create or replace function public.admin_set_status(p_user uuid, p_action text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if exists (select 1 from public.profiles p join public.admins a on a.email = p.email where p.id = p_user) then
    raise exception 'cannot change an admin' using errcode = '22023';
  end if;
  if p_action = 'block' then
    update public.profiles set status = 'blocked', blocked_reason = 'admin' where id = p_user;
  elsif p_action = 'revoke' then
    -- Cuts access completely. The user must redeem a NEW code to come back. Study history is kept.
    update public.profiles
       set status = 'pending', blocked_reason = null, redeemed_at = null, access_started_at = null,
           failed_attempts = 0, locked_until = null
     where id = p_user;
  elsif p_action = 'restore' then
    update public.profiles
       set status = case when redeemed_at is null then 'pending' else 'active' end,
           blocked_reason = null,
           access_started_at = case when redeemed_at is null then access_started_at else now() end
     where id = p_user;
  else
    raise exception 'bad action' using errcode = '22023';
  end if;
end $$;
