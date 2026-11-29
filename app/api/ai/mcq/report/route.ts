import { ok, fail, UUID_RE } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireStudent } from "@/lib/ai/practice";

export const dynamic = "force-dynamic";

/** Body: { item_id, reason }. reason is exactly "Out of syllabus" or "Wrong question". */
export async function POST(req: Request) {
  const who = await requireStudent();
  if ("error" in who) return who.error;

  let itemId: unknown, reason: unknown;
  try { ({ item_id: itemId, reason } = await req.json()); } catch { return fail("Invalid request", 400); }
  if (typeof itemId !== "string" || !UUID_RE.test(itemId) || (reason !== "Out of syllabus" && reason !== "Wrong question")) {
    return fail("Invalid request", 400);
  }
  const db = createAdminClient();
  if (!db) return fail("Something went wrong", 503);

  const r = await db.rpc("ai_report", { p_item: itemId, p_user: who.userId, p_reason: reason });
  if (r.error) return fail("Something went wrong", 500);
  if (r.data === "not_found") return fail("Not found", 404);
  return ok({ status: r.data === "already" ? "already" : "ok" });
}
