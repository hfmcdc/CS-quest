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
