-- Run once in Supabase -> SQL Editor on an EXISTING database. Adds Biology as a fifth study subject.
-- (A fresh install already has it: schema.sql was updated.) Safe to run more than once.

alter table public.activity_daily drop constraint if exists activity_daily_subject_check;
alter table public.activity_daily add constraint activity_daily_subject_check
  check (subject in ('computer', 'maths', 'chemistry', 'physics', 'biology'));

alter table public.item_progress drop constraint if exists item_progress_subject_check;
alter table public.item_progress add constraint item_progress_subject_check
  check (subject in ('computer', 'maths', 'chemistry', 'physics', 'biology'));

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
-- (create or replace keeps the existing grants, so nothing else is needed.)
