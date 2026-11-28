import webpush from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";

interface Sub { id: number; endpoint: string; p256dh: string; auth: string; failure_count: number }
export interface BroadcastResult { broadcasts: number; sent: number; failed: number; removed: number }

/**
 * Sends every announcement that is due (send time reached) to all saved devices, once.
 * claim_due_broadcasts() is atomic, so overlapping callers (the admin's "Send now" and the 15-minute scheduler)
 * can never send the same announcement twice. Students who have no push device still get the in-app banner.
 */
export async function dispatchDueBroadcasts(db: SupabaseClient): Promise<BroadcastResult> {
  const out: BroadcastResult = { broadcasts: 0, sent: 0, failed: 0, removed: 0 };
  const { data, error } = await db.rpc("claim_due_broadcasts");
  if (error || !data?.length) return out;

  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  const pushReady = !!pub && !!priv;
  if (pushReady) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", pub!, priv!);

  for (const b of data as { out_id: number; out_title: string; out_body: string }[]) {
    out.broadcasts++;
    let sent = 0, failed = 0;
    if (pushReady) {
      const payload = JSON.stringify({ title: b.out_title, body: b.out_body, url: "/", tag: `qmc-broadcast-${b.out_id}` });
      for (let from = 0; ; from += 500) {
        const { data: rows } = await db.from("push_subscriptions").select("id,endpoint,p256dh,auth,failure_count").order("id").range(from, from + 499);
        const subs = (rows ?? []) as Sub[];
        if (!subs.length) break;
        for (let i = 0; i < subs.length; i += 20) {
          await Promise.all(subs.slice(i, i + 20).map(async (s) => {
            try {
              await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 24 * 3600, urgency: "normal", timeout: 8000 });
              sent++;
            } catch (e) {
              failed++;
              const code = (e as { statusCode?: number }).statusCode;
              if (code === 404 || code === 410) { await db.from("push_subscriptions").delete().eq("id", s.id); out.removed++; }
            }
          }));
        }
        if (subs.length < 500) break;
      }
    }
    await db.rpc("finish_broadcast", { p_id: b.out_id, p_sent: sent, p_failed: failed });
    out.sent += sent; out.failed += failed;
  }
  return out;
}
