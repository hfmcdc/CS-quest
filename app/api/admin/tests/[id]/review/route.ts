import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError, UUID_RE } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Admin decision on a flagged attempt: { decision: "valid" | "invalidated", note?: string }. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) return fail("Not found", 404);
  let body: { decision?: unknown; note?: unknown };
  try { body = await req.json(); } catch { return fail("Invalid request", 400); }
  if (body.decision !== "valid" && body.decision !== "invalidated") return fail("Invalid request", 400);
  const note = typeof body.note === "string" ? body.note.slice(0, 500) : "";
  const { error } = await createClient().rpc("admin_review_attempt", { p_attempt: params.id, p_decision: body.decision, p_note: note });
  if (error) return rpcError(error);
  return ok({ ok: true });
}
