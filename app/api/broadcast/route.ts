import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

/** In-app copy of the latest announcement the student has not dismissed. */
export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  const { data, error } = await supabase.rpc("my_pending_broadcast");
  if (error) return rpcError(error);
  return ok({ broadcast: data ?? null });
}

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  let id: unknown;
  try { id = (await req.json())?.id; } catch { return fail("Invalid request", 400); }
  if (typeof id !== "number" || !Number.isSafeInteger(id) || id < 1) return fail("Invalid request", 400);
  const { error } = await supabase.rpc("dismiss_broadcast", { p_id: id });
  if (error) return rpcError(error);
  return ok({ ok: true });
}
