import { fail, ok, rpcError, UUID_RE } from "@/lib/api";
import { testContext } from "@/lib/tests/route";

export const dynamic = "force-dynamic";

/** Final submission. Grading happens in the database against the key stored at start; submitting twice returns the same result. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) return fail("Not found", 404);
  const ctx = await testContext();
  if ("error" in ctx) return ctx.error;
  let answers: unknown = null;
  try { answers = (await req.json())?.answers ?? null; } catch { /* a body is optional: the autosaved answers are used */ }
  if (answers && (typeof answers !== "object" || Array.isArray(answers) || Object.keys(answers as object).length > 60)) return fail("Invalid request", 400);
  const { data, error } = await ctx.svc.rpc("test_submit", { p_user: ctx.user.id, p_attempt: params.id, p_answers: answers });
  if (error) return rpcError(error);
  if ((data as { error?: string }).error) return fail("Not found", 404);
  return ok(data as object);
}
