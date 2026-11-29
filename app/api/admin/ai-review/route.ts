import { ok, fail, UUID_RE } from "@/lib/api";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

async function adminOnly() {
  const supabase = createClient();
  const [{ data: { user } }, { data: access }] = await Promise.all([supabase.auth.getUser(), supabase.rpc("my_access_state")]);
  return !!user && (access as { state?: string } | null)?.state === "admin";
}

/** Admin: questions that were reported or hidden, newest first. */
export async function GET() {
  if (!(await adminOnly())) return fail("Forbidden", 403);
  const db = createAdminClient();
  if (!db) return fail("Something went wrong", 503);
  const { data, error } = await db.from("ai_items")
    .select("id, subject, chapter, topic, difficulty, body, report_count, admin_decision, is_hidden, created_at")
    .or("report_count.gt.0,is_hidden.eq.true")
    .order("created_at", { ascending: false }).limit(200);
  if (error) return fail("Something went wrong", 500);
  return ok({ items: data ?? [] });
}

/** Admin: { item_id, decision } where decision is "keep" (show again, never auto-hide) or "remove" (hide for good). */
export async function POST(req: Request) {
  if (!(await adminOnly())) return fail("Forbidden", 403);
  let itemId: unknown, decision: unknown;
  try { ({ item_id: itemId, decision } = await req.json()); } catch { return fail("Invalid request", 400); }
  if (typeof itemId !== "string" || !UUID_RE.test(itemId) || (decision !== "keep" && decision !== "remove")) return fail("Invalid request", 400);
  const db = createAdminClient();
  if (!db) return fail("Something went wrong", 503);
  const { error } = await db.from("ai_items").update({ admin_decision: decision, is_hidden: decision === "remove" }).eq("id", itemId);
  if (error) return fail("Something went wrong", 500);
  return ok({ ok: true });
}
