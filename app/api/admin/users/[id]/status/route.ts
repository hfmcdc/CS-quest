import { createClient } from "@/lib/supabase/server";
import { UUID_RE, fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) return fail("Not found", 404);
  let action = "";
  try { action = String((await req.json())?.action ?? ""); } catch { return fail("Invalid request", 400); }
  if (action !== "block" && action !== "restore" && action !== "revoke") return fail("Invalid action", 400);

  const supabase = createClient();
  const { error } = await supabase.rpc("admin_set_status", { p_user: params.id, p_action: action });
  if (error) return rpcError(error);
  return ok({ ok: true });
}
