import { fail, ok, rpcError, UUID_RE } from "@/lib/api";
import { testContext } from "@/lib/tests/route";

export const dynamic = "force-dynamic";

/** Autosave. Body: { answers: { "<questionId>": choiceIndex | null } }. The database ignores anything that is not part of this attempt. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) return fail("Not found", 404);
  const ctx = await testContext();
  if ("error" in ctx) return ctx.error;
  let answers: unknown;
  try { answers = (await req.json())?.answers; } catch { return fail("Invalid request", 400); }
  if (!answers || typeof answers !== "object" || Array.isArray(answers) || Object.keys(answers).length > 60) return fail("Invalid request", 400);
  const { data, error } = await ctx.svc.rpc("test_save", { p_user: ctx.user.id, p_attempt: params.id, p_answers: answers });
  if (error) return rpcError(error);
  if ((data as { error?: string }).error) return fail("Not found", 404);
  return ok(data as object);
}
