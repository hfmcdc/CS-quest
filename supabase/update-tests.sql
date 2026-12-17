-- =====================================================================================
-- Quest MC: chapter tests + test-integrity monitoring (run once in Supabase -> SQL Editor)
--
-- Security model (same as schema.sql, one addition)
--  * RLS is ON and there are NO policies: the browser can never read or write these tables.
--  * Student test functions are executable ONLY by the service role. The Next.js route handlers
--    authenticate the student (supabase.auth.getUser()) and pass the verified user id in, so a student
--    can never call them directly with a forged answer key, score, timer or incident.
--  * Admin functions are executable by signed-in users but start with is_admin(), like the rest.
--  * Incidents are append-only (a trigger rejects UPDATE and direct DELETE).
-- Requires SUPABASE_SERVICE_ROLE_KEY in the server environment (see SETUP.md, "Chapter tests").
-- =====================================================================================

alter table public.profiles add column if not exists restricted_until timestamptz;  -- timed 24h restriction after confirmed integrity strikes

-- ------------------------------------------------------------------ tables
create table if not exists public.test_attempts (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles(id) on delete cascade,
  subject          text not null check (subject in ('computer', 'maths', 'chemistry', 'physics', 'biology')),
  chapter          text not null check (char_length(chapter) between 1 and 80),
  format           text not null check (format in ('exam', 'mcq')),
  payload          jsonb not null,                       -- the questions exactly as shown (no answers)
  answer_key       jsonb not null,                       -- { "<qid>": { "a": index, "n": optionCount, "w": "why" } }
  answers          jsonb not null default '{}'::jsonb,   -- { "<qid>": chosenIndex }, autosaved
  marks_correct    int not null,
  marks_wrong      int not null,
  max_score        int not null,
  started_at       timestamptz not null default now(),
  expires_at       timestamptz not null,                 -- the only clock that counts
  status           text not null default 'in_progress' check (status in ('in_progress', 'submitted', 'expired', 'terminated')),
  submitted_at     timestamptz,
  score            int,
  correct          int,
  wrong            int,
  unattempted      int,
  integrity_status text not null default 'clean' check (integrity_status in ('clean', 'suspicious')),
  switch_count     int not null default 0,
  hidden_since     timestamptz,
  review_status    text not null default 'none' check (review_status in ('none', 'pending', 'valid', 'invalidated')),
  review_note      text,
  reviewed_by      uuid references auth.users(id) on delete set null,
  reviewed_at      timestamptz
);
create unique index if not exists test_one_active on public.test_attempts (user_id) where status = 'in_progress';
create index if not exists test_attempts_user on public.test_attempts (user_id, started_at desc);
create index if not exists test_attempts_flagged on public.test_attempts (started_at desc) where switch_count > 0;

create table if not exists public.test_incidents (
  id          bigint generated always as identity primary key,
  attempt_id  uuid not null references public.test_attempts(id) on delete cascade,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  event_no    int not null,
  kind        text not null check (kind in ('tab_switch', 'left_and_returned')),
  hidden_ms   int not null check (hidden_ms >= 0),
  occurred_at timestamptz not null default now()
);
create index if not exists test_incidents_attempt on public.test_incidents (attempt_id, occurred_at);

alter table public.test_attempts  enable row level security;
alter table public.test_incidents enable row level security;
revoke all on public.test_attempts, public.test_incidents from anon, authenticated;

-- Incidents can be inserted but never edited or removed (deleting a student or attempt still cascades).
create or replace function public.test_incidents_guard() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' or pg_trigger_depth() < 2 then
    raise exception 'integrity records are append-only' using errcode = '42501';
  end if;
  return old;
end $$;
drop trigger if exists test_incidents_no_update on public.test_incidents;
create trigger test_incidents_no_update before update on public.test_incidents for each row execute function public.test_incidents_guard();
drop trigger if exists test_incidents_no_delete on public.test_incidents;
create trigger test_incidents_no_delete before delete on public.test_incidents for each row execute function public.test_incidents_guard();

-- ------------------------------------------------------------------ the 24h restriction is part of the access state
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

-- ------------------------------------------------------------------ internal helpers (no direct access)
create or replace function public._test_grade(p_key jsonb, p_answers jsonb, p_mc int, p_mw int) returns jsonb
language plpgsql immutable set search_path = public as $$
declare r record; c int := 0; w int := 0; u int := 0;
begin
  for r in select k.key as qid, k.value as spec from jsonb_each(p_key) k loop
    if jsonb_exists(p_answers, r.qid) then
      if (p_answers ->> r.qid)::int = (r.spec ->> 'a')::int then c := c + 1; else w := w + 1; end if;
    else
      u := u + 1;
    end if;
  end loop;
  return jsonb_build_object('correct', c, 'wrong', w, 'unattempted', u, 'score', c * p_mc + w * p_mw);
end $$;

-- Keeps only well-formed answers for questions that are in this attempt.
create or replace function public._test_clean(p_key jsonb, p_in jsonb) returns jsonb
language plpgsql immutable set search_path = public as $$
declare r record; out jsonb := '{}'::jsonb; v text;
begin
  if p_in is null or jsonb_typeof(p_in) <> 'object' then return out; end if;
  for r in select k.key as qid, k.value as val from jsonb_each(p_in) k loop
    if jsonb_exists(p_key, r.qid) and jsonb_typeof(r.val) = 'number' then
      v := r.val #>> '{}';
      if v ~ '^[0-9]+$' and v::int < (p_key -> r.qid ->> 'n')::int then
        out := out || jsonb_build_object(r.qid, v::int);
      end if;
    end if;
  end loop;
  return out;
end $$;

create or replace function public._test_close(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
declare a public.test_attempts%rowtype; g jsonb;
begin
  select * into a from public.test_attempts where id = p_id and status = 'in_progress' for update;
  if not found then return; end if;
  g := public._test_grade(a.answer_key, a.answers, a.marks_correct, a.marks_wrong);
  update public.test_attempts
     set status = p_status,
         submitted_at = case when p_status = 'expired' then least(now(), a.expires_at) else now() end,
         score = (g ->> 'score')::int, correct = (g ->> 'correct')::int, wrong = (g ->> 'wrong')::int,
         unattempted = (g ->> 'unattempted')::int, hidden_since = null
   where id = p_id;
end $$;

create or replace function public._test_view(p_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.test_attempts%rowtype;
begin
  select * into a from public.test_attempts where id = p_id;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  return jsonb_build_object(
    'id', a.id, 'subject', a.subject, 'chapter', a.chapter, 'format', a.format, 'status', a.status,
    'startedAt', a.started_at, 'expiresAt', a.expires_at, 'now', now(),
    'maxScore', a.max_score, 'marksCorrect', a.marks_correct, 'marksWrong', a.marks_wrong,
    'questions', a.payload, 'answers', a.answers,
    'integrity', a.integrity_status, 'review', a.review_status,
    'result', case when a.status <> 'in_progress' then jsonb_build_object(
        'score', case when a.review_status = 'invalidated' then null else a.score end,
        'correct', a.correct, 'wrong', a.wrong, 'unattempted', a.unattempted, 'submittedAt', a.submitted_at) end,
    -- the answer key is revealed only for attempts that finished normally and were not invalidated
    'key', case when a.status in ('submitted', 'expired') and a.review_status <> 'invalidated' then a.answer_key end);
end $$;

-- Records one confirmed violation. Strike n counts this student's flagged attempts the admin has not cleared.
-- Strike 1: attempt ends (auto-submitted), flagged for review. Strike 2+: also a 24h account restriction (admins exempt).
create or replace function public._test_violation(p_attempt uuid, p_hidden_ms int, p_kind text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.test_attempts%rowtype; v_prior int; v_strike int; v_until timestamptz;
begin
  select * into a from public.test_attempts where id = p_attempt for update;
  select count(*) into v_prior from public.test_attempts t
   where t.user_id = a.user_id and t.id <> a.id and t.integrity_status = 'suspicious' and t.review_status <> 'valid';
  v_strike := v_prior + 1;
  insert into public.test_incidents (attempt_id, user_id, event_no, kind, hidden_ms)
  values (a.id, a.user_id, a.switch_count + 1, p_kind, greatest(0, least(coalesce(p_hidden_ms, 0), 86400000)));
  update public.test_attempts
     set switch_count = switch_count + 1, integrity_status = 'suspicious', review_status = 'pending'
   where id = a.id;
  perform public._test_close(a.id, 'terminated');
  if v_strike >= 2
     and not exists (select 1 from public.profiles p join public.admins ad on ad.email = p.email where p.id = a.user_id) then
    v_until := now() + interval '24 hours';
    update public.profiles set restricted_until = v_until where id = a.user_id;
  end if;
  return jsonb_build_object('action', case when v_until is not null then 'restricted' else 'terminated' end,
                            'strike', v_strike, 'restrictedUntil', v_until);
end $$;

-- ------------------------------------------------------------------ student functions (service role only)
create or replace function public.test_active(p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public._test_close(t.id, 'expired') from public.test_attempts t
   where t.user_id = p_user and t.status = 'in_progress' and t.expires_at < now();
  select id into v_id from public.test_attempts where user_id = p_user and status = 'in_progress';
  return jsonb_build_object('attemptId', v_id);
end $$;

create or replace function public.test_start(p_user uuid, p_subject text, p_chapter text, p_format text,
                                             p_payload jsonb, p_key jsonb, p_minutes int, p_mc int, p_mw int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_prof public.profiles%rowtype; v_id uuid; v_n int; v_exists uuid;
begin
  select * into v_prof from public.profiles where id = p_user;
  if not found then return jsonb_build_object('error', 'forbidden'); end if;
  if not exists (select 1 from public.admins a where a.email = v_prof.email) then
    if v_prof.status <> 'active' then return jsonb_build_object('error', 'forbidden'); end if;
    if v_prof.restricted_until is not null and v_prof.restricted_until > now() then
      return jsonb_build_object('error', 'restricted', 'until', v_prof.restricted_until);
    end if;
  end if;

  perform public._test_close(t.id, 'expired') from public.test_attempts t
   where t.user_id = p_user and t.status = 'in_progress' and t.expires_at < now();
  select id into v_exists from public.test_attempts where user_id = p_user and status = 'in_progress';
  if v_exists is not null then return jsonb_build_object('error', 'exists', 'attemptId', v_exists); end if;

  select count(*) into v_n from public.test_attempts where user_id = p_user and started_at > now() - interval '24 hours';
  if v_n >= 12 then return jsonb_build_object('error', 'rate_limited'); end if;

  v_n := (select count(*) from jsonb_object_keys(p_key));
  begin
    insert into public.test_attempts (user_id, subject, chapter, format, payload, answer_key, marks_correct, marks_wrong, max_score, expires_at)
    values (p_user, p_subject, p_chapter, p_format, p_payload, p_key, p_mc, p_mw, v_n * p_mc, now() + make_interval(mins => p_minutes))
    returning id into v_id;
  exception when unique_violation then
    select id into v_exists from public.test_attempts where user_id = p_user and status = 'in_progress';
    return jsonb_build_object('error', 'exists', 'attemptId', v_exists);
  end;
  return jsonb_build_object('attemptId', v_id);
end $$;

-- Loads an attempt. Closes it if time is up, and treats a long absence (page left and reopened) as a violation.
create or replace function public.test_get(p_user uuid, p_attempt uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.test_attempts%rowtype; v jsonb;
begin
  select * into a from public.test_attempts where id = p_attempt and user_id = p_user for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if a.status = 'in_progress' and now() > a.expires_at then
    perform public._test_close(a.id, 'expired');
  elsif a.status = 'in_progress' and a.hidden_since is not null and now() - a.hidden_since >= interval '15 seconds' then
    v := public._test_violation(a.id, (extract(epoch from now() - a.hidden_since) * 1000)::int, 'left_and_returned');
    return public._test_view(a.id) || jsonb_build_object('violation', v);
  elsif a.status = 'in_progress' then
    update public.test_attempts set hidden_since = null where id = a.id;
  end if;
  return public._test_view(a.id);
end $$;

create or replace function public.test_save(p_user uuid, p_attempt uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.test_attempts%rowtype; v_clean jsonb; r record; v_new jsonb;
begin
  select * into a from public.test_attempts where id = p_attempt and user_id = p_user for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if a.status <> 'in_progress' then return jsonb_build_object('status', a.status); end if;
  if now() > a.expires_at + interval '5 seconds' then
    perform public._test_close(a.id, 'expired');
    return jsonb_build_object('status', 'expired');
  end if;
  v_new := a.answers;
  -- null removes an answer; a valid index sets it; anything else is ignored
  if p_answers is not null and jsonb_typeof(p_answers) = 'object' then
    for r in select k.key as qid, k.value as val from jsonb_each(p_answers) k loop
      if jsonb_typeof(r.val) = 'null' then v_new := v_new - r.qid; end if;
    end loop;
  end if;
  v_clean := public._test_clean(a.answer_key, p_answers);
  v_new := v_new || v_clean;
  update public.test_attempts set answers = v_new where id = a.id;
  return jsonb_build_object('status', 'in_progress', 'answered', (select count(*) from jsonb_object_keys(v_new)));
end $$;

-- Final submission. Idempotent: a second call returns the stored result and never re-grades.
create or replace function public.test_submit(p_user uuid, p_attempt uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.test_attempts%rowtype; v_final text;
begin
  select * into a from public.test_attempts where id = p_attempt and user_id = p_user for update;
  if not found then return jsonb_build_object('error', 'not_found'); end if;
  if a.status <> 'in_progress' then return public._test_view(a.id) || jsonb_build_object('duplicate', true); end if;
  if now() <= a.expires_at + interval '10 seconds' then
    if p_answers is not null and jsonb_typeof(p_answers) = 'object' then
      update public.test_attempts set answers = public._test_clean(a.answer_key, p_answers) where id = a.id;
    end if;
  end if;
  v_final := case when now() >= a.expires_at then 'expired' else 'submitted' end;
  perform public._test_close(a.id, v_final);
  return public._test_view(a.id);
end $$;

-- Tab visibility reports. 'hidden' stamps the server clock; 'visible' ends the absence and may record a violation.
create or replace function public.test_report(p_user uuid, p_attempt uuid, p_kind text, p_hidden_ms int) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a public.test_attempts%rowtype; v_ms int;
begin
  select * into a from public.test_attempts where id = p_attempt and user_id = p_user for update;
  if not found then return jsonb_build_object('action', 'not_found'); end if;
  if a.status <> 'in_progress' then return jsonb_build_object('action', 'finished'); end if;
  if now() > a.expires_at then
    perform public._test_close(a.id, 'expired');
    return jsonb_build_object('action', 'expired');
  end if;
  if p_kind = 'hidden' then
    update public.test_attempts set hidden_since = now() where id = a.id;
    return jsonb_build_object('action', 'ok');
  elsif p_kind = 'visible' then
    v_ms := case when a.hidden_since is not null
                 then least((extract(epoch from now() - a.hidden_since) * 1000)::bigint, 86400000)::int
                 else least(greatest(coalesce(p_hidden_ms, 0), 0), 3600000) end;
    update public.test_attempts set hidden_since = null where id = a.id;
    if v_ms >= 3000 then return public._test_violation(a.id, v_ms, 'tab_switch'); end if;
    return jsonb_build_object('action', 'ignored');
  end if;
  return jsonb_build_object('action', 'ok');
end $$;

-- ------------------------------------------------------------------ admin functions
create or replace function public.admin_list_test_incidents() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  perform public._test_close(t.id, 'expired') from public.test_attempts t where t.status = 'in_progress' and t.expires_at < now();
  return coalesce((
    select jsonb_agg(j.o order by j.started_at desc) from (
      select t.started_at,
        jsonb_build_object(
          'testId', t.id, 'userId', t.user_id, 'email', p.email, 'name', p.full_name,
          'subject', t.subject, 'chapter', t.chapter, 'format', t.format,
          'switches', t.switch_count, 'status', t.status, 'integrity', t.integrity_status,
          'review', t.review_status, 'note', t.review_note, 'reviewedAt', t.reviewed_at,
          'startedAt', t.started_at, 'submittedAt', t.submitted_at,
          'score', t.score, 'maxScore', t.max_score,
          'incidents', coalesce((select jsonb_agg(jsonb_build_object('at', i.occurred_at, 'no', i.event_no, 'hiddenMs', i.hidden_ms, 'kind', i.kind) order by i.occurred_at)
                                   from public.test_incidents i where i.attempt_id = t.id), '[]'::jsonb),
          'strikes', (select count(*) from public.test_attempts s where s.user_id = t.user_id and s.integrity_status = 'suspicious' and s.review_status <> 'valid'),
          'restrictedUntil', case when p.restricted_until > now() then p.restricted_until end,
          'accountStatus', p.status
        ) as o
      from public.test_attempts t join public.profiles p on p.id = t.user_id
      where t.switch_count > 0
      order by t.started_at desc limit 200) j), '[]'::jsonb);
end $$;

-- p_decision: 'valid' (clears the strike; lifts the 24h restriction if fewer than 2 strikes remain) | 'invalidated' (strike stays, score hidden)
create or replace function public.admin_review_attempt(p_attempt uuid, p_decision text, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_decision not in ('valid', 'invalidated') then raise exception 'bad decision' using errcode = '22023'; end if;
  update public.test_attempts
     set review_status = p_decision, review_note = left(coalesce(p_note, ''), 500), reviewed_by = auth.uid(), reviewed_at = now()
   where id = p_attempt and switch_count > 0
   returning user_id into v_user;
  if v_user is null then raise exception 'attempt not found' using errcode = '22023'; end if;
  if p_decision = 'valid'
     and (select count(*) from public.test_attempts s where s.user_id = v_user and s.integrity_status = 'suspicious' and s.review_status <> 'valid') < 2 then
    update public.profiles set restricted_until = null where id = v_user and restricted_until is not null;
  end if;
end $$;

-- p_hours = 0 lifts the restriction; 1..720 sets a restriction from now. Admins cannot be restricted.
create or replace function public.admin_set_restriction(p_user uuid, p_hours int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_hours < 0 or p_hours > 720 then raise exception 'bad duration' using errcode = '22023'; end if;
  if exists (select 1 from public.profiles p join public.admins a on a.email = p.email where p.id = p_user) then
    raise exception 'cannot change an admin' using errcode = '22023';
  end if;
  update public.profiles
     set restricted_until = case when p_hours = 0 then null else now() + make_interval(hours => p_hours) end
   where id = p_user;
end $$;

-- ------------------------------------------------------------------ permissions
do $$
declare f text;
begin
  foreach f in array array[
    '_test_grade(jsonb, jsonb, int, int)', '_test_clean(jsonb, jsonb)', '_test_close(uuid, text)', '_test_view(uuid)',
    '_test_violation(uuid, int, text)', 'test_active(uuid)',
    'test_start(uuid, text, text, text, jsonb, jsonb, int, int, int)', 'test_get(uuid, uuid)', 'test_save(uuid, uuid, jsonb)',
    'test_submit(uuid, uuid, jsonb)', 'test_report(uuid, uuid, text, int)',
    'admin_list_test_incidents()', 'admin_review_attempt(uuid, text, text)', 'admin_set_restriction(uuid, int)',
    'my_access_state()'
  ] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  foreach f in array array[
    'test_active(uuid)', 'test_start(uuid, text, text, text, jsonb, jsonb, int, int, int)', 'test_get(uuid, uuid)',
    'test_save(uuid, uuid, jsonb)', 'test_submit(uuid, uuid, jsonb)', 'test_report(uuid, uuid, text, int)'
  ] loop
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
  foreach f in array array['admin_list_test_incidents()', 'admin_review_attempt(uuid, text, text)', 'admin_set_restriction(uuid, int)', 'my_access_state()'] loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
