-- =====================================================================================
-- CS Quest: access control + activity tracking (run once in Supabase -> SQL Editor)
--
-- Security model
--  * Row Level Security is ON for every table and there are NO policies, so the browser
--    (anon / authenticated keys) can never read or write a table directly.
--  * All access goes through the SECURITY DEFINER functions below, which read the caller
--    from the signed JWT (auth.uid(), auth.jwt()). No service-role key is used anywhere.
--  * Admin = a Google account whose email is in public.admins (checked inside the DB).
-- =====================================================================================

create extension if not exists pgcrypto with schema extensions;

-- ------------------------------------------------------------------ tables
create table if not exists public.admins (email text primary key);
insert into public.admins (email) values ('abhinavsmallan447@gmail.com') on conflict do nothing;

create table if not exists public.profiles (
  id                 uuid primary key references auth.users(id) on delete cascade,
  email              text not null,
  full_name          text,
  avatar_url         text,
  status             text not null default 'active' check (status in ('pending', 'active', 'blocked')),
  blocked_reason     text check (blocked_reason in ('admin', 'inactive')),
  access_started_at  timestamptz,           -- start of the 15-day inactivity clock (redeem or restore time)
  redeemed_at        timestamptz,
  last_active_at     timestamptz,           -- last time genuine study time was recorded
  last_heartbeat_at  timestamptz,           -- used to cap how much time one request can claim
  failed_attempts    int not null default 0,
  locked_until       timestamptz,           -- brute-force guard for code entry
  created_at         timestamptz not null default now()
);

create table if not exists public.access_codes (
  code         text primary key,                                   -- QM-XXXXX-XXXXX
  created_at   timestamptz not null default now(),
  created_by   uuid references auth.users(id) on delete set null,
  expires_at   timestamptz not null default (now() + interval '24 hours'),
  redeemed_by  uuid references public.profiles(id) on delete set null,
  redeemed_at  timestamptz
);

create table if not exists public.activity_daily (
  user_id        uuid not null references public.profiles(id) on delete cascade,
  day            date not null,                                    -- India (IST) calendar day
  subject        text not null check (subject in ('computer', 'maths', 'chemistry', 'physics', 'biology')),
  active_seconds int  not null default 0 check (active_seconds >= 0),
  primary key (user_id, day, subject)
);

alter table public.admins         enable row level security;
alter table public.profiles       enable row level security;
alter table public.access_codes   enable row level security;
alter table public.activity_daily enable row level security;
revoke all on public.admins, public.profiles, public.access_codes, public.activity_daily from anon, authenticated;

-- ------------------------------------------------------------------ profile on first sign-in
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

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------------------ helpers
create or replace function public.ist_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Kolkata')::date $$;

-- Admin only when signed in through Google AND the email is in public.admins.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'provider'), '') = 'google'
     and exists (select 1 from public.admins a where a.email = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;

-- Inactivity rule: a day is "genuine" when it has >= 300 s (5 min) of active study.
-- An active user is blocked once MORE than 15 consecutive days have passed with none
-- (counted from their last genuine day, or from redeem / restore if they never had one).
create or replace function public.block_inactive(p_user uuid default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles p
     set status = 'blocked', blocked_reason = 'inactive'
   where p.status = 'active'
     and (p_user is null or p.id = p_user)
     and not exists (select 1 from public.admins a where a.email = p.email)
     and public.ist_today() - greatest(
           (coalesce(p.access_started_at, p.redeemed_at, p.created_at) at time zone 'Asia/Kolkata')::date,
           coalesce((select max(d.day) from (
                       select day from public.activity_daily
                        where user_id = p.id group by day having sum(active_seconds) >= 300) d),
                    date '1970-01-01')
         ) > 15;
end $$;

-- ------------------------------------------------------------------ student functions
create or replace function public.my_access_state() returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_status text; v_reason text;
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
  select status, blocked_reason into v_status, v_reason from public.profiles where id = v_uid;
  if not found then return jsonb_build_object('state', 'pending'); end if;
  return jsonb_build_object('state', v_status, 'reason', v_reason);
end $$;

-- Returns: ok | invalid | locked | blocked | already_active | unauthenticated
create or replace function public.redeem_code(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_prof public.profiles%rowtype; v_norm text; v_n int;
begin
  if v_uid is null then return 'unauthenticated'; end if;
  select * into v_prof from public.profiles where id = v_uid for update;
  if not found then return 'unauthenticated'; end if;
  if v_prof.status = 'active'  then return 'already_active'; end if;
  if v_prof.status = 'blocked' then return 'blocked'; end if;
  if v_prof.locked_until is not null and v_prof.locked_until > now() then return 'locked'; end if;

  v_norm := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));

  -- One atomic statement: valid only if unused AND not expired. Two people cannot both win.
  update public.access_codes
     set redeemed_by = v_uid, redeemed_at = now()
   where replace(code, '-', '') = v_norm and redeemed_by is null and expires_at > now();
  get diagnostics v_n = row_count;

  if v_n = 1 then
    update public.profiles
       set status = 'active', blocked_reason = null, access_started_at = now(), redeemed_at = now(),
           failed_attempts = 0, locked_until = null
     where id = v_uid;
    return 'ok';
  end if;

  update public.profiles
     set failed_attempts = case when failed_attempts + 1 >= 8 then 0 else failed_attempts + 1 end,
         locked_until    = case when failed_attempts + 1 >= 8 then now() + interval '15 minutes' else locked_until end
   where id = v_uid;
  return 'invalid';
end $$;

-- p_seconds: {"physics": 12, "maths": 5}. The server never trusts the claim blindly: a request can
-- credit at most the wall-clock time since the previous one (so two tabs or a script cannot multiply time).
-- Returns: ok | pending | blocked | bad_request | unauthenticated
create or replace function public.record_activity(p_seconds jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_prof public.profiles%rowtype; v_admin boolean := public.is_admin();
  v_total numeric := 0; v_elapsed numeric; v_allowed numeric; v_scale numeric; v_credit int; v_sum int := 0;
  r record;
begin
  if v_uid is null then return 'unauthenticated'; end if;
  if not v_admin then perform public.block_inactive(v_uid); end if;
  select * into v_prof from public.profiles where id = v_uid for update;
  if not found then return 'unauthenticated'; end if;
  if not v_admin and v_prof.status <> 'active' then return v_prof.status; end if;
  if p_seconds is null or jsonb_typeof(p_seconds) <> 'object' then return 'bad_request'; end if;

  for r in select key, value from jsonb_each_text(p_seconds)
            where key in ('computer', 'maths', 'chemistry', 'physics', 'biology') and value ~ '^[0-9]{1,5}$' loop
    v_total := v_total + r.value::int;
  end loop;
  if v_total <= 0 then return 'ok'; end if;

  v_elapsed := case when v_prof.last_heartbeat_at is null then 35
                    else extract(epoch from (now() - v_prof.last_heartbeat_at)) end;
  v_allowed := least(v_total, 65, v_elapsed + 1);
  if v_allowed <= 0 then return 'ok'; end if;
  v_scale := v_allowed / v_total;

  for r in select key, value from jsonb_each_text(p_seconds)
            where key in ('computer', 'maths', 'chemistry', 'physics', 'biology') and value ~ '^[0-9]{1,5}$' loop
    v_credit := floor(r.value::int * v_scale + 0.5)::int;
    if v_credit > 0 then
      insert into public.activity_daily (user_id, day, subject, active_seconds)
      values (v_uid, public.ist_today(), r.key, v_credit)
      on conflict (user_id, day, subject)
      do update set active_seconds = public.activity_daily.active_seconds + excluded.active_seconds;
      v_sum := v_sum + v_credit;
    end if;
  end loop;

  if v_sum > 0 then
    update public.profiles set last_heartbeat_at = now(), last_active_at = now() where id = v_uid;
  end if;
  return 'ok';
end $$;

create or replace function public.my_activity()
returns table (day date, subject text, active_seconds int)
language sql stable security definer set search_path = public as $$
  select a.day, a.subject, a.active_seconds from public.activity_daily a where a.user_id = auth.uid() order by a.day
$$;

create or replace function public.my_profile()
returns table (email text, full_name text, last_active_at timestamptz, access_started_at timestamptz, status text)
language sql stable security definer set search_path = public as $$
  select p.email, p.full_name, p.last_active_at, p.access_started_at, p.status from public.profiles p where p.id = auth.uid()
$$;

-- ------------------------------------------------------------------ admin functions (each checks is_admin())
create or replace function public.admin_generate_code() returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   -- 32 symbols, no I / O / 0 / 1
  v_bytes bytea; v_raw text; v_code text; v_row public.access_codes; i int;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  loop
    v_bytes := gen_random_bytes(10);
    v_raw := '';
    for i in 0..9 loop
      v_raw := v_raw || substr(alphabet, (get_byte(v_bytes, i) & 31) + 1, 1);
    end loop;
    v_code := 'QM-' || substr(v_raw, 1, 5) || '-' || substr(v_raw, 6, 5);
    begin
      insert into public.access_codes (code, created_by) values (v_code, auth.uid()) returning * into v_row;
      exit;
    exception when unique_violation then null;
    end;
  end loop;
  return jsonb_build_object('code', v_row.code, 'created_at', v_row.created_at, 'expires_at', v_row.expires_at);
end $$;

create or replace function public.admin_list_codes()
returns table (code text, created_at timestamptz, expires_at timestamptz, redeemed_at timestamptz,
               redeemed_by_email text, redeemed_by_name text, state text)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select c.code, c.created_at, c.expires_at, c.redeemed_at, p.email, p.full_name,
           case when c.redeemed_by is not null then 'used' when c.expires_at <= now() then 'expired' else 'unused' end
      from public.access_codes c left join public.profiles p on p.id = c.redeemed_by
     order by c.created_at desc limit 100;
end $$;

create or replace function public.admin_list_users()
returns table (id uuid, email text, full_name text, avatar_url text, status text, blocked_reason text,
               access_started_at timestamptz, redeemed_at timestamptz, last_active_at timestamptz,
               created_at timestamptz, is_admin boolean, total_seconds bigint, today_seconds bigint)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  perform public.block_inactive(null);   -- apply the 15-day rule to everyone before listing
  return query
    select p.id, p.email, p.full_name, p.avatar_url, p.status, p.blocked_reason, p.access_started_at, p.redeemed_at,
           p.last_active_at, p.created_at,
           exists (select 1 from public.admins a where a.email = p.email),
           coalesce((select sum(d.active_seconds) from public.activity_daily d where d.user_id = p.id), 0)::bigint,
           coalesce((select sum(d.active_seconds) from public.activity_daily d
                      where d.user_id = p.id and d.day = public.ist_today()), 0)::bigint
      from public.profiles p order by p.last_active_at desc nulls last, p.created_at desc;
end $$;

create or replace function public.admin_activity(p_user uuid default null)
returns table (user_id uuid, day date, subject text, active_seconds int)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return query select a.user_id, a.day, a.subject, a.active_seconds from public.activity_daily a
                where p_user is null or a.user_id = p_user order by a.day;
end $$;

-- p_action: 'block' | 'restore' | 'revoke'. 'revoke' removes access until a new code is redeemed. Restoring restarts the 15-day clock; a user who never redeemed a code goes back to 'pending'.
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

-- ------------------------------------------------------------------ permissions: signed-in users only
do $$
declare f text;
begin
  foreach f in array array[
    'ist_today()', 'is_admin()', 'block_inactive(uuid)', 'my_access_state()', 'redeem_code(text)',
    'record_activity(jsonb)', 'my_activity()', 'my_profile()', 'admin_generate_code()', 'admin_list_codes()',
    'admin_list_users()', 'admin_activity(uuid)', 'admin_set_status(uuid, text)', 'handle_new_user()'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array[
    'is_admin()', 'my_access_state()', 'redeem_code(text)', 'record_activity(jsonb)', 'my_activity()', 'my_profile()',
    'admin_generate_code()', 'admin_list_codes()', 'admin_list_users()', 'admin_activity(uuid)', 'admin_set_status(uuid, text)'
  ] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
-- Run once in Supabase -> SQL Editor. Adds completion tracking (questions answered correctly + flashcards flipped, per student).
-- Same security model as the rest of the schema: RLS on, no table access from the browser, everything through the functions below.

create table if not exists public.item_progress (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  subject  text not null check (subject in ('computer', 'maths', 'chemistry', 'physics', 'biology')),
  kind     text not null check (kind in ('q', 'c')),                         -- q = question answered correctly, c = flashcard flipped
  item_id  text not null check (char_length(item_id) between 1 and 160),
  done_at  timestamptz not null default now(),
  primary key (user_id, subject, kind, item_id)
);
alter table public.item_progress enable row level security;
revoke all on public.item_progress from anon, authenticated;

-- p_items: [{"s":"physics","k":"q","i":"<item id>"}, ...]  (the API route has already checked every id against the real question bank)
-- Returns: ok | pending | blocked | bad_request | unauthenticated
create or replace function public.record_progress(p_items jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_prof public.profiles%rowtype; v_admin boolean := public.is_admin(); r jsonb;
begin
  if v_uid is null then return 'unauthenticated'; end if;
  select * into v_prof from public.profiles where id = v_uid;
  if not found then return 'unauthenticated'; end if;
  if not v_admin and v_prof.status <> 'active' then return v_prof.status; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 60 then return 'bad_request'; end if;

  for r in select value from jsonb_array_elements(p_items) loop
    if jsonb_typeof(r) = 'object'
       and (r ->> 's') in ('computer', 'maths', 'chemistry', 'physics', 'biology')
       and (r ->> 'k') in ('q', 'c')
       and char_length(coalesce(r ->> 'i', '')) between 1 and 160 then
      insert into public.item_progress (user_id, subject, kind, item_id)
      values (v_uid, r ->> 's', r ->> 'k', r ->> 'i')
      on conflict do nothing;
    end if;
  end loop;
  return 'ok';
end $$;

create or replace function public.my_progress_items()
returns table (subject text, kind text, item_id text)
language sql stable security definer set search_path = public as $$
  select p.subject, p.kind, p.item_id from public.item_progress p where p.user_id = auth.uid()
$$;

revoke all on function public.record_progress(jsonb), public.my_progress_items() from public, anon, authenticated;
grant execute on function public.record_progress(jsonb), public.my_progress_items() to authenticated;

-- NOTE: the access-code step was removed. For an existing database also run supabase/update-no-code.sql.
