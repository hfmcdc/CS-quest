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

## 4. Run
```bash
npm install
npm run dev
```

## 5. Check it works
1. Open the site signed out: you land on the **Premium ₹999** page. Every other URL (`/computer`, `/api/...`) redirects there.
2. Sign in with `abhinavsmallan447@gmail.com`: you reach the app, and an **Admin** button appears in the top bar.
3. In **Admin -> Generate code**, copy the code. In a private window sign in with a second Google account and redeem it.
4. Reuse the same code from a third account: it must be rejected. A code older than 24 hours must also be rejected.
5. Study for a minute in any subject, leave the tab idle for 60 seconds, and check **Stats**: time stops counting while idle.
6. In Admin, **Block** the friend: their very next page load goes to the "access paused" screen, and any open study tab is sent there within 30 seconds.

## How the rules work
| Rule | Where it is enforced |
| --- | --- |
| Only people with a redeemed code (or the admin) can open any page or API | `middleware.ts`, on the server, before anything is served |
| A code works once and expires 24 h after creation | `redeem_code()` in the database, one atomic statement |
| Wrong-code guessing is limited | 8 wrong attempts lock code entry for 15 minutes |
| Only the admin can make codes, list users, block or restore | Every `admin_*` database function checks `is_admin()` |
| Revoke: cut access so the person needs a NEW code to return | `admin_set_status(..., 'revoke')`: status goes back to "needs code"; study history is kept |
| 15 days without genuine activity blocks the user | `block_inactive()`, applied on every access check and every admin list |
| Study time counts only while really studying | `components/ActivityTracker.tsx` (visible tab + interaction in the last 60 s) and a wall-clock cap in `record_activity()` |
| A genuine day | At least 5 minutes of active study that India (IST) day |

Tunable numbers: `IDLE_MS`, `FLUSH_MS`, `MIN_DAY_SECONDS` in `lib/access.ts`; the same 300 s / 15 days appear in `schema.sql` (`block_inactive`).

## Known limits (honest notes)
- **Question banks are still shipped as JavaScript.** The pages and APIs are protected, but the static files under `/_next/static/` are public by design in Next.js, so someone who already knows an exact chunk URL could read it. Fully hiding the content would mean moving every question bank behind an authenticated API. Not done, because it is a large change to working features.
- **The service worker no longer caches pages offline.** Offline copies would bypass the gate for a blocked user. Static assets are still cached.
- **Tracking can't be forged into huge numbers, but a determined friend with a script could still fake roughly real-time study.** That is inherent to any client-side tracker and fine for a friends-only site.
- Blocking takes effect on the next page load or within 30 s for someone actively studying (Next.js may serve already-visited screens from its in-browser cache until then).
