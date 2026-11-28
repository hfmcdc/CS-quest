import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { dispatchDueBroadcasts } from "@/lib/broadcastSend";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/** Admin only (the middleware and the database both enforce it). */
export async function GET() {
  const { data, error } = await createClient().rpc("admin_list_broadcasts");
  if (error) return rpcError(error);
  return ok({ broadcasts: data ?? [] });
}

/** Body: { title, body, sendAt: ISO string | null }. null = send now. */
export async function POST(req: Request) {
  let b: { title?: unknown; body?: unknown; sendAt?: unknown };
  try { b = await req.json(); } catch { return fail("Invalid request", 400); }
  const title = typeof b.title === "string" ? b.title.trim() : "", body = typeof b.body === "string" ? b.body.trim() : "";
  if (!title || title.length > 60 || !body || body.length > 200) return fail("Enter a title (up to 60 characters) and a message (up to 200).", 400);

  let sendAt: string | null = null;
  if (b.sendAt != null) {
    const t = typeof b.sendAt === "string" ? Date.parse(b.sendAt) : NaN;
    if (Number.isNaN(t)) return fail("Pick a valid time.", 400);
    if (t > Date.now() + 60_000) sendAt = new Date(t).toISOString();   // a time in the past or within a minute means "now"
  }

  const supabase = createClient();
  const { data: id, error } = await supabase.rpc("admin_create_broadcast", { p_title: title, p_body: body, p_send_at: sendAt });
  if (error) return rpcError(error);

  if (sendAt) return ok({ id, status: "scheduled" }, 201);

  const db = createAdminClient();
  if (!db) return ok({ id, status: "scheduled", warning: "SUPABASE_SERVICE_ROLE_KEY is missing, so it will go out with the next scheduler run once that is set." }, 201);
  const r = await dispatchDueBroadcasts(db);
  return ok({ id, status: "sent", ...r }, 201);
}

export async function DELETE(req: Request) {
  let id: unknown;
  try { id = (await req.json())?.id; } catch { return fail("Invalid request", 400); }
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1) return fail("Invalid request", 400);
  const { error } = await createClient().rpc("admin_cancel_broadcast", { p_id: id });
  if (error) return rpcError(error);
  return ok({ ok: true });
}
