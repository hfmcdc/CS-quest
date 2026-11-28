-- =====================================================================================
-- Quest MC: reminders v2 (run once in Supabase -> SQL Editor, AFTER update-reminders.sql). Safe to re-run.
--   1. Reminders are ON by default for every active student (they can turn either off in Settings).
--   2. Admin broadcasts: announcements / maintenance notices, sent now or scheduled.
-- =====================================================================================

-- ------------------------------------------------------------------ 1. on by default
alter table public.reminder_prefs alter column morning_enabled set default true;
alter table public.reminder_prefs alter column evening_enabled set default true;

-- A student with no saved row simply has the defaults: both on, India time until their device timezone is synced.
create or replace function public.my_reminder_prefs() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'morning',  coalesce(rp.morning_enabled, true),
    'evening',  coalesce(rp.evening_enabled, true),
    'timezone', coalesce(rp.timezone, 'Asia/Kolkata'),
    'examDate', (select nullif(value, '') from public.app_settings where key = 'exam_date'))
  from (select auth.uid() as uid) u left join public.reminder_prefs rp on rp.user_id = u.uid
$$;

-- Creates the row (with both reminders on) if the student has none yet, so their timezone is remembered.
create or replace function public.sync_reminder_timezone(p_tz text) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'unauthenticated'; end if;
  if not public.valid_timezone(p_tz) then return 'bad_request'; end if;
  insert into public.reminder_prefs (user_id, timezone) values (auth.uid(), p_tz)
  on conflict (user_id) do update set timezone = excluded.timezone, updated_at = now()
    where public.reminder_prefs.timezone <> excluded.timezone;
  return 'ok';
exception when foreign_key_violation then return 'unauthenticated';
end $$;

create or replace function public.claim_due_reminders()
returns table (out_user uuid, out_kind text, out_day date, out_days_left int, out_variant text)
language plpgsql security definer set search_path = public as $$
declare
  r record; v_local timestamp; v_day date; v_t time; v_kind text; v_variant text; v_n int; v_exam date;
begin
  select nullif(value, '')::date into v_exam from public.app_settings where key = 'exam_date';

  for r in
    select p.id,
           coalesce(rp.timezone, 'Asia/Kolkata')    as timezone,
           coalesce(rp.morning_enabled, true)       as morning_enabled,
           coalesce(rp.evening_enabled, true)       as evening_enabled
      from public.profiles p left join public.reminder_prefs rp on rp.user_id = p.id
     where (p.status = 'active' or exists (select 1 from public.admins a where a.email = p.email))
       and (coalesce(rp.morning_enabled, true) or coalesce(rp.evening_enabled, true))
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

-- ------------------------------------------------------------------ 2. admin broadcasts
create table if not exists public.broadcasts (
  id         bigint generated always as identity primary key,
  title      text not null check (char_length(title) between 1 and 60),
  body       text not null check (char_length(body) between 1 and 200),
  send_at    timestamptz not null default now(),
  status     text not null default 'scheduled' check (status in ('scheduled', 'sending', 'sent', 'cancelled')),
  created_at timestamptz not null default now(),
  sent_at    timestamptz,
  push_sent  int not null default 0,
  push_failed int not null default 0
);
create table if not exists public.broadcast_seen (
  broadcast_id bigint not null references public.broadcasts(id) on delete cascade,
  user_id      uuid   not null references public.profiles(id) on delete cascade,
  seen_at      timestamptz not null default now(),
  primary key (broadcast_id, user_id)
);
alter table public.broadcasts      enable row level security;
alter table public.broadcast_seen  enable row level security;
revoke all on public.broadcasts, public.broadcast_seen from anon, authenticated;

create or replace function public.admin_create_broadcast(p_title text, p_body text, p_send_at timestamptz) returns bigint
language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_title, ''))) not between 1 and 60 or char_length(btrim(coalesce(p_body, ''))) not between 1 and 200 then
    raise exception 'Title (max 60) and message (max 200) are required' using errcode = '22023';
  end if;
  insert into public.broadcasts (title, body, send_at) values (btrim(p_title), btrim(p_body), coalesce(p_send_at, now()))
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.admin_list_broadcasts()
returns table (id bigint, title text, body text, send_at timestamptz, status text, sent_at timestamptz, push_sent int, push_failed int)
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return query select b.id, b.title, b.body, b.send_at, b.status, b.sent_at, b.push_sent, b.push_failed
                 from public.broadcasts b order by b.created_at desc limit 15;
end $$;

create or replace function public.admin_cancel_broadcast(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.broadcasts set status = 'cancelled' where id = p_id and status = 'scheduled';
end $$;

-- Student side (in-app copy of any announcement from the last 7 days that they have not dismissed).
create or replace function public.my_pending_broadcast() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', b.id, 'title', b.title, 'body', b.body)
    from public.broadcasts b
   where auth.uid() is not null
     and b.status in ('sending', 'sent')
     and coalesce(b.sent_at, b.send_at) > now() - interval '7 days'
     and not exists (select 1 from public.broadcast_seen s where s.broadcast_id = b.id and s.user_id = auth.uid())
   order by b.send_at desc limit 1
$$;

create or replace function public.dismiss_broadcast(p_id bigint) returns text
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return 'unauthenticated'; end if;
  insert into public.broadcast_seen (broadcast_id, user_id) values (p_id, auth.uid()) on conflict do nothing;
  return 'ok';
exception when foreign_key_violation then return 'ok';
end $$;

-- Scheduler side (service role only). One atomic statement: a broadcast can be claimed by exactly one caller.
create or replace function public.claim_due_broadcasts()
returns table (out_id bigint, out_title text, out_body text)
language sql security definer set search_path = public as $$
  update public.broadcasts set status = 'sending'
   where status = 'scheduled' and send_at <= now()
  returning id, title, body
$$;

create or replace function public.finish_broadcast(p_id bigint, p_sent int, p_failed int) returns void
language sql security definer set search_path = public as $$
  update public.broadcasts set status = 'sent', sent_at = now(), push_sent = p_sent, push_failed = p_failed where id = p_id
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'admin_create_broadcast(text, text, timestamptz)', 'admin_list_broadcasts()', 'admin_cancel_broadcast(bigint)',
    'my_pending_broadcast()', 'dismiss_broadcast(bigint)', 'claim_due_broadcasts()', 'finish_broadcast(bigint, int, int)',
    'sync_reminder_timezone(text)', 'my_reminder_prefs()', 'claim_due_reminders()'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array[
    'admin_create_broadcast(text, text, timestamptz)', 'admin_list_broadcasts()', 'admin_cancel_broadcast(bigint)',
    'my_pending_broadcast()', 'dismiss_broadcast(bigint)', 'sync_reminder_timezone(text)', 'my_reminder_prefs()'
  ] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
  grant execute on function public.claim_due_reminders() to service_role;
  grant execute on function public.claim_due_broadcasts() to service_role;
  grant execute on function public.finish_broadcast(bigint, int, int) to service_role;
end $$;
