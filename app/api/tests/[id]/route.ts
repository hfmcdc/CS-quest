import { fail, ok, rpcError, UUID_RE } from "@/lib/api";
import { testContext } from "@/lib/tests/route";

export const dynamic = "force-dynamic";

/** The caller's own attempt (questions without answers while running; the result once finished). Someone else's id returns 404. */
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) return fail("Not found", 404);
  const ctx = await testContext();
  if ("error" in ctx) return ctx.error;
  const { data, error } = await ctx.svc.rpc("test_get", { p_user: ctx.user.id, p_attempt: params.id });
  if (error) return rpcError(error);
  if ((data as { error?: string }).error) return fail("Not found", 404);
  return ok(data as object);
}
