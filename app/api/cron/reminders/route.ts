import { timingSafeEqual } from "crypto";
import webpush from "web-push";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { dispatchDueBroadcasts } from "@/lib/broadcastSend";
import { buildReminder, type ReminderKind, type ReminderVariant } from "@/lib/reminders";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

interface Due { out_user: string; out_kind: ReminderKind; out_day: string; out_days_left: number | null; out_variant: ReminderVariant }
interface Sub { id: number; user_id: string; endpoint: string; p256dh: string; auth: string; failure_count: number }

const MAX_FAILURES = 5;
const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

function authorised(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 16) return false;
  const given = Buffer.from((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, ""));
  const want = Buffer.from(secret);
  return given.length === want.length && timingSafeEqual(given, want);
}

/**
 * Runs every 15 minutes (Supabase pg_cron -> this URL). Not reachable by students: it needs the CRON_SECRET.
 * 1. claim_due_reminders() picks students whose own local clock is in a window and claims each reminder once.
 * 2. Each claimed reminder is pushed to that student's devices; dead devices are removed.
 * 3. The outcome is logged, and anything not delivered as a push is left for the in-app banner.
 */
async function run(req: Request) {
  if (!authorised(req)) return json({ error: "Unauthorized" }, 401);
  const db = createAdminClient();
  if (!db) return json({ error: "SUPABASE_SERVICE_ROLE_KEY is not set" }, 503);

  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, vapidPrivate = process.env.VAPID_PRIVATE_KEY;
  const pushReady = !!vapidPublic && !!vapidPrivate;
  if (pushReady) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", vapidPublic!, vapidPrivate!);

  const { data, error } = await db.rpc("claim_due_reminders");
  if (error) return json({ error: "Could not read due reminders" }, 500);
  const due = (data ?? []) as Due[];

  let subs: Sub[] = [];
  if (due.length && pushReady) {
    const { data: rows } = await db.from("push_subscriptions").select("id,user_id,endpoint,p256dh,auth,failure_count").in("user_id", [...new Set(due.map((d) => d.out_user))]);
    subs = (rows ?? []) as Sub[];
  }

  const stats = { due: due.length, sent: 0, noPush: 0, failed: 0, removed: 0 };

  const handle = async (d: Due) => {
    const msg = buildReminder(d.out_kind, d.out_variant, d.out_days_left, d.out_day);
    const mine = subs.filter((s) => s.user_id === d.out_user);
    const payload = JSON.stringify({ title: msg.title, body: msg.body, url: "/", tag: `qmc-${d.out_kind}-${d.out_day}` });
    let delivered = 0, tried = 0;

    for (const s of mine) {
      tried++;
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 3 * 3600, urgency: "low", timeout: 8000 });
        delivered++;
        if (s.failure_count > 0) await db.from("push_subscriptions").update({ failure_count: 0 }).eq("id", s.id);
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) { await db.from("push_subscriptions").delete().eq("id", s.id); stats.removed++; }
        else if (s.failure_count + 1 >= MAX_FAILURES) { await db.from("push_subscriptions").delete().eq("id", s.id); stats.removed++; }
        else await db.from("push_subscriptions").update({ failure_count: s.failure_count + 1 }).eq("id", s.id);
      }
    }

    const status = delivered > 0 ? "sent" : tried === 0 ? "no_push" : "failed";
    if (status === "sent") stats.sent++; else if (status === "no_push") stats.noPush++; else stats.failed++;
    await db.rpc("mark_reminder_result", { p_user: d.out_user, p_kind: d.out_kind, p_day: d.out_day, p_status: status, p_message: `${msg.title}: ${msg.body}`, p_push_ok: delivered > 0 });
  };

  for (let i = 0; i < due.length; i += 10) await Promise.all(due.slice(i, i + 10).map((d) => handle(d).catch(() => { stats.failed++; })));

  // Announcements whose scheduled time has arrived.
  const broadcast = await dispatchDueBroadcasts(db).catch(() => null);

  // Roughly once a day, drop month-old history.
  if (new Date().getUTCHours() === 3 && new Date().getUTCMinutes() < 15) await db.rpc("prune_reminder_data");

  return json({ ok: true, ...stats, broadcast });
}

export const GET = run;
export const POST = run;
