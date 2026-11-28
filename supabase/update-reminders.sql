-- =====================================================================================
-- Quest MC: study reminders (run once in Supabase -> SQL Editor). Safe to re-run.
--
-- Same security model as the rest of the schema: RLS on, no table access from the browser,
-- everything through SECURITY DEFINER functions. The scheduler functions at the bottom are
-- callable ONLY by the service role (used by /api/cron/reminders), never by a signed-in student.
-- =====================================================================================

-- ------------------------------------------------------------------ tables
create table if not exists public.app_settings (
  key        text primary key,
  value      text,
  updated_at timestamptz not null default now()
);

create table if not exists public.reminder_prefs (
  user_id         uuid primary key references public.profiles(id) on delete cascade,
  morning_enabled boolean not null default false,          -- opt-in: nothing is sent until the student turns it on
  evening_enabled boolean not null default false,
  timezone        text not null default 'Asia/Kolkata',    -- IANA name, taken from the student's device
  updated_at      timestamptz not null default now()
);

create table if not exists public.push_subscriptions (
  id            bigint generated always as identity primary key,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  endpoint      text not null unique check (char_length(endpoint) between 20 and 2000),
  p256dh        text not null check (char_length(p256dh) between 20 and 200),
  auth          text not null check (char_length(auth) between 8 and 100),
  failure_count int  not null default 0,
  created_at    timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);

-- One row per student per local calendar day they opened the app.
create table if not exists public.daily_visits (
  user_id       uuid not null references public.profiles(id) on delete cascade,
  day           date not null,
  first_seen_at timestamptz not null default now(),
  primary key (user_id, day)
);

-- The primary key IS the duplicate guard: a reminder is "claimed" by inserting its row, and only the
-- insert that wins gets to send. A crash after the claim means at most one missed reminder, never two.
create table if not exists public.reminder_log (
  user_id    uuid not null references public.profiles(id) on delete cascade,
  kind       text not null check (kind in ('morning', 'evening')),
  local_day  date not null,                                  -- the student's own calendar day
  status     text not null check (status in ('claimed', 'sent', 'failed', 'no_push', 'skipped')),
  message    text,
  push_ok    boolean not null default false,
  seen_at    timestamptz,                                    -- set when the in-app copy is dismissed
  created_at timestamptz not null default now(),
  primary key (user_id, kind, local_day)
);

alter table public.app_settings      enable row level security;
alter table public.reminder_prefs    enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.daily_visits      enable row level security;
alter table public.reminder_log      enable row level security;
revoke all on public.app_settings, public.reminder_prefs, public.push_subscriptions,
              public.daily_visits, public.reminder_log from anon, authenticated;

-- ------------------------------------------------------------------ helpers
create or replace function public.valid_timezone(p_tz text) returns boolean
language sql stable as $$ select p_tz is not null and exists (select 1 from pg_timezone_names where name = p_tz) $$;

create or replace function public.user_timezone(p_user uuid) returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select timezone from public.reminder_prefs where user_id = p_user), 'Asia/Kolkata')
$$;

-- Daily goal = 5 minutes of active study (same 300 s rule as the streak and Home dashboard).
create or replace function public.reminder_goal_done(p_user uuid, p_day date) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select sum(active_seconds) from public.activity_daily where user_id = p_user and day = p_day), 0) >= 300
$$;

-- ------------------------------------------------------------------ student functions
create or replace function public.my_reminder_prefs() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'morning',  coalesce(rp.morning_enabled, false),
    'evening',  coalesce(rp.evening_enabled, false),
    'timezone', coalesce(rp.timezone, 'Asia/Kolkata'),
    'examDate', (select nullif(value, '') from public.app_settings where key = 'exam_date'))
  from (select auth.uid() as uid) u left join public.reminder_prefs rp on rp.user_id = u.uid
$$;

-- Returns: ok | pending | blocked | bad_request | unauthenticated
create or replace function public.set_reminder_prefs(p_morning boolean, p_evening boolean, p_tz text) returns text
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_status text; v_tz text;
begin
  if v_uid is null then return 'unauthenticated'; end if;
  select status into v_status from public.profiles where id = v_uid;
  if not found then return 'unauthenticated'; end if;
  if v_status <> 'active' and not public.is_admin() then return v_status; end if;
  if p_morning is null or p_evening is null then return 'bad_request'; end if;
  if p_tz is not null and not public.valid_timezone(p_tz) then return 'bad_request'; end if;
  v_tz := coalesce(p_tz, public.user_timezone(v_uid));
  insert into public.reminder_prefs (user_id, morning_enabled, evening_enabled, timezone)
  values (v_uid, p_morning, p_evening, v_tz)
  on conflict (user_id) do update
    set morning_enabled = excluded.morning_enabled, evening_enabled = excluded.evening_enabled,
        timezone = excluded.timezone, updated_at = now();
  return 'ok';
end $$;

-- Only the timezone changes (used when a student travels). Does nothing for students who never opted in.
create or replace function public.sync_reminder_timezone(p_tz text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'unauthenticated'; end if;
  if not public.valid_timezone(p_tz) then return 'bad_request'; end if;
  update public.reminder_prefs set timezone = p_tz, updated_at = now() where user_id = auth.uid() and timezone <> p_tz;
  return 'ok';
end $$;

create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text) returns text
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_status text;
begin
  if v_uid is null then return 'unauthenticated'; end if;
  select status into v_status from public.profiles where id = v_uid;
  if not found then return 'unauthenticated'; end if;
  if v_status <> 'active' and not public.is_admin() then return v_status; end if;
  -- A device belongs to whoever is signed in on it now, so re-saving an endpoint moves it to this student.
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth)
  values (v_uid, p_endpoint, p_p256dh, p_auth)
  on conflict (endpoint) do update set user_id = v_uid, p256dh = excluded.p256dh, auth = excluded.auth, failure_count = 0;
  -- Keep at most 5 devices per student.
  delete from public.push_subscriptions
   where user_id = v_uid and id not in (select id from public.push_subscriptions where user_id = v_uid order by id desc limit 5);
  return 'ok';
end $$;

create or replace function public.remove_push_subscription(p_endpoint text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'unauthenticated'; end if;
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id = auth.uid();
  return 'ok';
end $$;

-- "Visited today": recorded once per local day. Returns ok | pending | blocked | unauthenticated
create or replace function public.record_visit() returns text
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_status text;
begin
  if v_uid is null then return 'unauthenticated'; end if;
  select status into v_status from public.profiles where id = v_uid;
  if not found then return 'unauthenticated'; end if;
  if v_status <> 'active' and not public.is_admin() then return v_status; end if;
  insert into public.daily_visits (user_id, day)
  values (v_uid, (now() at time zone public.user_timezone(v_uid))::date)
  on conflict do nothing;
  return 'ok';
end $$;

-- In-app fallback: today's reminder that the phone/browser did not (or could not) show, still unread.
-- An evening reminder disappears by itself once the daily goal is done.
create or replace function public.my_pending_reminder() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_day date; l public.reminder_log%rowtype;
begin
  if v_uid is null then return null; end if;
  v_day := (now() at time zone public.user_timezone(v_uid))::date;
  select * into l from public.reminder_log
   where user_id = v_uid and local_day = v_day and push_ok = false and seen_at is null
     and status in ('no_push', 'failed') and message is not null
   order by created_at desc limit 1;
  if not found then return null; end if;
  if l.kind = 'evening' and public.reminder_goal_done(v_uid, v_day) then return null; end if;
  return jsonb_build_object('kind', l.kind, 'day', l.local_day, 'message', l.message);
end $$;

create or replace function public.dismiss_reminder(p_kind text, p_day date) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'unauthenticated'; end if;
  update public.reminder_log set seen_at = now() where user_id = auth.uid() and kind = p_kind and local_day = p_day;
  return 'ok';
end $$;

-- ------------------------------------------------------------------ admin: exam date
-- Stored as a plain date; empty means "not set", and the countdown is then left out of the message.
create or replace function public.admin_get_exam_date() returns text
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return (select nullif(value, '') from public.app_settings where key = 'exam_date');
end $$;

create or replace function public.admin_set_exam_date(p_date date) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_date is null then
    delete from public.app_settings where key = 'exam_date';
  else
    insert into public.app_settings (key, value) values ('exam_date', to_char(p_date, 'YYYY-MM-DD'))
    on conflict (key) do update set value = excluded.value, updated_at = now();
  end if;
end $$;

-- ------------------------------------------------------------------ scheduler (service role only)
-- Called every 15 minutes. Finds students whose OWN local clock is inside a reminder window, claims the
-- reminder (the duplicate guard) and returns what must be sent. Windows are 90 minutes wide so a delayed
-- or missed tick still delivers, and the claim guarantees it is delivered only once per local day.
--   morning: 08:00 to 09:29 local        evening: 17:00 to 18:29 local
-- Evening is skipped (and logged as skipped) when the daily goal is already complete.
create or replace function public.claim_due_reminders()
returns table (out_user uuid, out_kind text, out_day date, out_days_left int, out_variant text)
language plpgsql security definer set search_path = public as $$
declare
  r record; v_local timestamp; v_day date; v_t time; v_kind text; v_variant text; v_n int; v_exam date;
begin
  select nullif(value, '')::date into v_exam from public.app_settings where key = 'exam_date';

  for r in
    select p.id, rp.timezone, rp.morning_enabled, rp.evening_enabled
      from public.reminder_prefs rp join public.profiles p on p.id = rp.user_id
     where (rp.morning_enabled or rp.evening_enabled)
       and (p.status = 'active' or exists (select 1 from public.admins a where a.email = p.email))
  loop
    v_local := now() at time zone r.timezone;
    v_day := v_local::date;
    v_t := v_local::time;

    foreach v_kind in array array['morning', 'evening'] loop
      if v_kind = 'morning' and not (r.morning_enabled and v_t >= time '08:00' and v_t < time '09:30') then continue; end if;
      if v_kind = 'evening' and not (r.evening_enabled and v_t >= time '17:00' and v_t < time '18:30') then continue; end if;

      if v_kind = 'evening' then
        if public.reminder_goal_done(r.id, v_day) then
          insert into public.reminder_log (user_id, kind, local_day, status) values (r.id, v_kind, v_day, 'skipped') on conflict do nothing;
          continue;
        end if;
        v_variant := case when exists (select 1 from public.daily_visits dv where dv.user_id = r.id and dv.day = v_day)
                          then 'started' else 'not_visited' end;
      else
        v_variant := 'morning';
      end if;

      insert into public.reminder_log (user_id, kind, local_day, status) values (r.id, v_kind, v_day, 'claimed') on conflict do nothing;
      get diagnostics v_n = row_count;
      if v_n = 1 then
        out_user := r.id; out_kind := v_kind; out_day := v_day; out_variant := v_variant;
        out_days_left := case when v_exam is not null and v_exam >= v_day then (v_exam - v_day) else null end;
        return next;
      end if;
    end loop;
  end loop;
end $$;

create or replace function public.mark_reminder_result(p_user uuid, p_kind text, p_day date, p_status text, p_message text, p_push_ok boolean)
returns void language sql security definer set search_path = public as $$
  update public.reminder_log set status = p_status, message = left(p_message, 300), push_ok = coalesce(p_push_ok, false)
   where user_id = p_user and kind = p_kind and local_day = p_day and status = 'claimed'
$$;

-- Housekeeping: keep a month of history.
create or replace function public.prune_reminder_data() returns void
language sql security definer set search_path = public as $$
  delete from public.reminder_log where local_day < (now() - interval '30 days')::date;
  delete from public.daily_visits where day < (now() - interval '30 days')::date;
$$;

-- ------------------------------------------------------------------ permissions
do $$
declare f text;
begin
  foreach f in array array[
    'valid_timezone(text)', 'user_timezone(uuid)', 'reminder_goal_done(uuid, date)',
    'my_reminder_prefs()', 'set_reminder_prefs(boolean, boolean, text)', 'sync_reminder_timezone(text)',
    'save_push_subscription(text, text, text)', 'remove_push_subscription(text)', 'record_visit()',
    'my_pending_reminder()', 'dismiss_reminder(text, date)', 'admin_get_exam_date()', 'admin_set_exam_date(date)',
    'claim_due_reminders()', 'mark_reminder_result(uuid, text, date, text, text, boolean)', 'prune_reminder_data()'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array[
    'my_reminder_prefs()', 'set_reminder_prefs(boolean, boolean, text)', 'sync_reminder_timezone(text)',
    'save_push_subscription(text, text, text)', 'remove_push_subscription(text)', 'record_visit()',
    'my_pending_reminder()', 'dismiss_reminder(text, date)', 'admin_get_exam_date()', 'admin_set_exam_date(date)'
  ] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  -- Scheduler functions: service role only.
  grant execute on function public.claim_due_reminders() to service_role;
  grant execute on function public.mark_reminder_result(uuid, text, date, text, text, boolean) to service_role;
  grant execute on function public.prune_reminder_data() to service_role;
  grant select, update, delete on public.push_subscriptions to service_role;
end $$;
