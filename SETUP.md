# Setting up access control, tracking and the admin panel

One-time setup, about 15 minutes. Everything is free-tier.

## 1. Create the Supabase project
1. Go to <https://supabase.com>, create a project (pick a region near India, e.g. Mumbai `ap-south-1`).
2. Open **SQL Editor -> New query**, paste the whole of `supabase/schema.sql`, and press **Run**.
   It creates the tables, locks them down (Row Level Security, no direct access) and adds the access functions.
   It also registers `abhinavsmallan447@gmail.com` as the admin. To change the admin, edit the `insert into public.admins` line first.

## 2. Google sign-in
1. <https://console.cloud.google.com> -> create or pick a project -> **APIs & Services -> OAuth consent screen**
   (External, add your email; keep it in "Testing" and add each friend's Gmail under **Test users**, or publish it so anyone can sign in).
2. **Credentials -> Create credentials -> OAuth client ID -> Web application.**
   Under **Authorized redirect URIs** add: `https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
3. Copy the Client ID and Client secret.
4. Supabase -> **Authentication -> Sign In / Providers -> Google**: enable it and paste both values.
5. Supabase -> **Authentication -> Sign In / Providers -> Email**: **turn it OFF.** Only Google sign-in should exist.
   (The admin check also requires a Google login, but there is no reason to leave other doors open.)
6. Supabase -> **Authentication -> URL Configuration**
   - Site URL: your production URL, e.g. `https://your-app.vercel.app`
   - Redirect URLs: add `https://your-app.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`

## 3. Environment variables
Copy `.env.example` to `.env.local` and fill in the two values, then add the same two in
**Vercel -> Project -> Settings -> Environment Variables** and redeploy. Without them the site shows a 503 (it fails closed on purpose).

## 3b. Completion tracking (percentages on Home, Learn and Progress)
In Supabase -> **SQL Editor**, run `supabase/update-progress.sql` once. (It is also at the end of `schema.sql`, so a fresh install already has it.)
If you skip it, everything still works and the dashboards show study time instead of percentages.

## 3c. Biology (existing database only)
In Supabase -> **SQL Editor**, run `supabase/update-biology.sql` once. It adds `biology` as an allowed subject for study time and completion tracking. Skip it on a fresh install (`schema.sql` already includes it). Until it is run, Biology still works, but its study time and progress are not saved.

## 3d. Chapter tests and test-integrity monitoring
1. In Supabase -> **SQL Editor**, run `supabase/update-tests.sql` once. It adds the attempt and incident tables (locked down with RLS), the grading and integrity functions, and the 24-hour restriction to the access check.
2. The test routes need the service-role key on the server (it is never sent to the browser). Make sure `SUPABASE_SERVICE_ROLE_KEY` is set in `.env.local` and in Vercel, then redeploy. Without it, **Test** shows "Tests are not set up yet" and everything else keeps working. The reason: student test functions can be run only by the server, so a student can never submit their own score, answer key, timer or incident.
3. Add questions in `lib/tests/banks/<subject>.ts` (format in `lib/tests/banks/README.md`) and run `npm run verify:tests`. A chapter's test opens once it has 40 valid questions.

How the rules work:
| Rule | Where it is enforced |
| --- | --- |
| 40 questions, 35 minutes, deadline set at start | `test_start()`; only the database clock counts, the on-screen timer is display only |
| Marking: 40 MCQs, 1 mark each, no negative marking | Stored per attempt at start; `_test_grade()` grades server-side |
| One test at a time, no double submit | Unique index on active attempts; `test_submit()` returns the stored result on a repeat |
| Answers never reach the browser during a test | Answer key is stored in the attempt; the client payload has none |
| Tab switch (hidden over 3 s) ends the test, flagged for review | `test_report()` / `_test_violation()`; incident rows are append-only |
| Second flagged test: 24h account restriction (admins exempt) | `my_access_state()` returns `blocked` / `integrity` until it expires on its own |
| Admin reviews: valid, invalidate, lift or restrict, block | `admin_review_attempt()`, `admin_set_restriction()`, all check `is_admin()` |

Honest limits: tab detection runs in the browser, so it is a deterrent and a record, not proof. A determined student can block the report, which is why the clock, grading and key stay on the server and every flag goes to you for a human decision. Phones can hide a page for innocent reasons (calls, notification shade), which is why absences under 3 seconds are ignored and every flag can be cleared by you. A student with a flagged test they did not cause can appeal to the admin.

## 4. Run
```bash
npm install
npm run dev
```

## 5. Check it works
1. Open the site signed out: you land on the **Sign up** page. Every other URL (`/computer`, `/api/...`) redirects there.
2. Sign in with `abhinavsmallan447@gmail.com`: you reach the app, and an **Admin** button appears in the top bar.
3. In a private window sign in with a second Google account: you go straight into the app, no code needed.
4. (Existing database only) run `supabase/update-no-code.sql` once in the SQL Editor.
5. Study for a minute in any subject, leave the tab idle for 60 seconds, and check **Stats**: time stops counting while idle.
6. In Admin, **Block** the friend: their very next page load goes to the "access paused" screen, and any open study tab is sent there within 30 seconds.

## How the rules work
| Rule | Where it is enforced |
| --- | --- |
| Only signed-in people can open any page or API | `middleware.ts`, on the server, before anything is served |
| Only the admin can list users, block or restore | Every `admin_*` database function checks `is_admin()` |
| 15 days without genuine activity blocks the user | `block_inactive()`, applied on every access check and every admin list |
| Study time counts only while really studying | `components/ActivityTracker.tsx` (visible tab + interaction in the last 60 s) and a wall-clock cap in `record_activity()` |
| A genuine day | At least 5 minutes of active study that India (IST) day |

Tunable numbers: `IDLE_MS`, `FLUSH_MS`, `MIN_DAY_SECONDS` in `lib/access.ts`; the same 300 s / 15 days appear in `schema.sql` (`block_inactive`).

## Known limits (honest notes)
- **Question banks are still shipped as JavaScript.** The pages and APIs are protected, but the static files under `/_next/static/` are public by design in Next.js, so someone who already knows an exact chunk URL could read it. Fully hiding the content would mean moving every question bank behind an authenticated API. Not done, because it is a large change to working features.
- **The service worker no longer caches pages offline.** Offline copies would bypass the gate for a blocked user. Static assets are still cached.
- **Tracking can't be forged into huge numbers, but a determined friend with a script could still fake roughly real-time study.** That is inherent to any client-side tracker and fine for a friends-only site.
- Blocking takes effect on the next page load or within 30 s for someone actively studying (Next.js may serve already-visited screens from its in-browser cache until then).

## 6. Study reminders (optional, free)
Morning (8:00 AM) and evening (5:00 PM) reminders, in each student's own timezone. Both are **on by default** and each student can switch either off in **Settings**. Browsers never allow a site to enable push silently, so each student taps **Turn on notifications** once (the app offers it); until then they see the reminder inside the app.

1. **Database:** SQL Editor -> run `supabase/update-reminders.sql`, then `supabase/update-reminders-2.sql` (default-on and announcements), once each.
2. **Keys:** run `npm run vapid` (or `npx web-push generate-vapid-keys`). Add these in **Vercel -> Settings -> Environment Variables** and redeploy:
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY` = the public key
   - `VAPID_PRIVATE_KEY` = the private key (secret)
   - `VAPID_SUBJECT` = `mailto:` + your email
   - `SUPABASE_SERVICE_ROLE_KEY` = Supabase -> Project Settings -> API -> `service_role` key (secret; server-only, used only by the scheduler)
   - `CRON_SECRET` = any random 32+ character string
3. **Scheduler (every 15 minutes):** Supabase -> Database -> Extensions -> enable **pg_cron** and **pg_net**. Then in the SQL Editor run (replace both values; do not commit this):
   ```sql
   select cron.schedule('qmc-reminders', '*/15 * * * *', $$
     select net.http_post(
       url     := 'https://YOUR-APP.vercel.app/api/cron/reminders',
       headers := jsonb_build_object('Authorization', 'Bearer YOUR_CRON_SECRET', 'Content-Type', 'application/json'),
       body    := '{}'::jsonb) $$);
   ```
   To stop it: `select cron.unschedule('qmc-reminders');`
4. **Exam date:** sign in as admin -> **Admin -> CBSE Class 12 Board Exam date**. It is empty until you set it, and nothing is hardcoded. Until it is set, the morning reminder shows only the motivational line.
5. **Test:** as a student, turn on a reminder in Settings and tap **Turn on notifications**. To force a send, set your own row in `reminder_prefs` to a timezone where it is currently 08:00-09:29 or 17:00-18:29 (for example `update public.reminder_prefs set timezone = 'Asia/Tokyo' where user_id = '<your id>';`), then run `curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://YOUR-APP.vercel.app/api/cron/reminders`. The reply shows how many were sent. Each reminder can fire only once per local day, so delete your row from `reminder_log` to test again.

How the rules are met:
| Requirement | How |
| --- | --- |
| No client timers | Only the server scheduler sends; the browser never decides when |
| No duplicates | `reminder_log` primary key (student, kind, local day) is claimed before sending; the notification `tag` also replaces any repeat on the device |
| Evening only if needed | Skipped (logged `skipped`) when today's 5-minute goal is complete |
| Visited today | `daily_visits`, written once per local day when the app opens |
| Permission | The browser prompt appears only after tapping **Turn on notifications** |
| Failures | Expired devices (404/410) are removed; other failures are counted and removed after 5; undelivered reminders appear as an in-app banner instead |
| iPhone | Push works only after "Add to Home Screen" (iOS 16.4+); otherwise the in-app banner is used |

Known limits: the daily goal uses the same per-day study totals as the streak, which are bucketed by India (IST) day, so students outside India may see the goal check shifted by their offset. Scheduling windows are 90 minutes wide, so a delayed tick still delivers once.

## 7. Announcements (updates and maintenance)
**Admin -> Send an announcement.** Type a title (60 characters) and message (200), then **Send now** or **Schedule** a time. Students with notifications on get a push; everyone else sees a card inside Quest MC until they dismiss it (shown for 7 days). Scheduled announcements go out at the next 15-minute scheduler run after the chosen time. A scheduled one can be cancelled until it is sent. Needs the same setup as reminders (step 6) plus `update-reminders-2.sql`.

## 8. The notification pop-up
On every visit (full page load, after the loading splash) a signed-in student who has not allowed notifications sees a dialog: **Allow notifications / Not now**. Allow opens the browser's own prompt. Once allowed, the dialog never appears again and the device is kept subscribed automatically. If they decline or close it, it appears again on their next visit. If the browser has Quest MC **blocked**, the dialog explains how to unblock it (no website can re-open a blocked browser prompt). If a student switches notifications off on purpose in Settings, the dialog stays away on that device. On iPhone it explains Add to Home Screen.

## 9. The notification bell
A bell sits in the top bar (phone) and in the sidebar (desktop). A red badge shows how many notifications are new. Tapping it opens a small list (like YouTube's) with admin announcements (last 30 days) and the student's own reminders (last 7 days); opening it clears the badge. Nothing pops up over the page any more. Run `supabase/update-reminders-3.sql` once for it (after `update-reminders-2.sql`).
