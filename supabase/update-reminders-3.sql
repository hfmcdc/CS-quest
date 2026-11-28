-- =====================================================================================
-- Quest MC: notification bell (run once in Supabase -> SQL Editor, after update-reminders-2.sql). Safe to re-run.
-- A student's notification list = announcements from the admin (30 days) + their own reminders (7 days).
-- =====================================================================================
create or replace function public.my_notifications() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(t.x order by t.at desc) from (
      select u.x, u.at from (
        select jsonb_build_object('key', 'b' || b.id, 'type', 'announcement', 'title', b.title, 'body', b.body,
                 'at', coalesce(b.sent_at, b.send_at),
                 'unread', not exists (select 1 from public.broadcast_seen s where s.broadcast_id = b.id and s.user_id = v_uid)) as x,
               coalesce(b.sent_at, b.send_at) as at
          from public.broadcasts b
         where b.status in ('sending', 'sent') and coalesce(b.sent_at, b.send_at) > now() - interval '30 days'
        union all
        select jsonb_build_object('key', 'r-' || l.kind || '-' || l.local_day, 'type', 'reminder',
                 'title', split_part(l.message, ': ', 1), 'body', substr(l.message, position(': ' in l.message) + 2),
                 'at', l.created_at,
                 'unread', (l.seen_at is null and not (l.kind = 'evening' and public.reminder_goal_done(v_uid, l.local_day)))) as x,
               l.created_at as at
          from public.reminder_log l
         where l.user_id = v_uid and l.message is not null and l.status in ('sent', 'no_push', 'failed')
           and l.created_at > now() - interval '7 days'
      ) u order by u.at desc limit 30
    ) t), '[]'::jsonb);
end $$;

create or replace function public.mark_notifications_read() returns text
language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then return 'unauthenticated'; end if;
  insert into public.broadcast_seen (broadcast_id, user_id)
    select b.id, v_uid from public.broadcasts b where b.status in ('sending', 'sent') on conflict do nothing;
  update public.reminder_log set seen_at = now() where user_id = v_uid and seen_at is null and message is not null;
  return 'ok';
end $$;

revoke all on function public.my_notifications() from public, anon, authenticated;
revoke all on function public.mark_notifications_read() from public, anon, authenticated;
grant execute on function public.my_notifications() to authenticated;
grant execute on function public.mark_notifications_read() to authenticated;
