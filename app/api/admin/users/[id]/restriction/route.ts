import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError, UUID_RE } from "@/lib/api";

export const dynamic = "force-dynamic";

/** { hours: 0 } lifts a restriction; { hours: 24 } restricts the account for 24 hours. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) return fail("Not found", 404);
  let hours: unknown;
  try { hours = (await req.json())?.hours; } catch { return fail("Invalid request", 400); }
  if (typeof hours !== "number" || !Number.isInteger(hours) || hours < 0 || hours > 720) return fail("Invalid request", 400);
  const { error } = await createClient().rpc("admin_set_restriction", { p_user: params.id, p_hours: hours });
  if (error) return rpcError(error);
  return ok({ ok: true });
}
