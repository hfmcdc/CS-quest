import { fail, ok, rpcError, UUID_RE } from "@/lib/api";
import { testContext } from "@/lib/tests/route";

export const dynamic = "force-dynamic";

/**
 * Tab-visibility reports from the running test. Body: { kind: "hidden" | "visible", hiddenMs?: number }.
 * The server decides what counts: it stamps its own clock on "hidden", ignores absences under the 3-second grace period,
 * counts strikes itself, and records the incident. The browser only reports; it cannot clear, lower or edit anything.
 */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) return fail("Not found", 404);
  const ctx = await testContext();
  if ("error" in ctx) return ctx.error;
  let body: { kind?: unknown; hiddenMs?: unknown };
  try { body = await req.json(); } catch { return fail("Invalid request", 400); }
  if (body.kind !== "hidden" && body.kind !== "visible") return fail("Invalid request", 400);
  const ms = typeof body.hiddenMs === "number" && Number.isFinite(body.hiddenMs) ? Math.max(0, Math.min(Math.round(body.hiddenMs), 3_600_000)) : 0;
  const { data, error } = await ctx.svc.rpc("test_report", { p_user: ctx.user.id, p_attempt: params.id, p_kind: body.kind, p_hidden_ms: ms });
  if (error) return rpcError(error);
  if ((data as { action?: string }).action === "not_found") return fail("Not found", 404);
  return ok(data as object);
}
