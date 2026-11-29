-- Reports for AI questions: one report per student per question, auto-hide at 3, admin can overrule.
create unique index if not exists ai_reports_one_per_student on public.ai_reports (item_id, user_id);

drop function if exists public.ai_report(uuid, uuid, text);
create function public.ai_report(p_item uuid, p_user uuid, p_reason text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  if p_reason not in ('Out of syllabus', 'Wrong question') then return 'bad_reason'; end if;
  if not exists (select 1 from public.ai_items where id = p_item) then return 'not_found'; end if;

  insert into public.ai_reports (item_id, user_id, reason) values (p_item, p_user, p_reason)
  on conflict do nothing;
  if not found then return 'already'; end if;

  update public.ai_items
     set report_count = coalesce(report_count, 0) + 1,
         is_hidden = is_hidden or (coalesce(report_count, 0) + 1 >= 3 and admin_decision is distinct from 'keep')
   where id = p_item
   returning report_count into n;
  return 'ok';
end;
$$;

revoke all on function public.ai_report(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.ai_report(uuid, uuid, text) to service_role;
