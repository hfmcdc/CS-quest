import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Records that the student opened Quest MC today (feeds the evening reminder check). */
export async function POST() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  const { data, error } = await supabase.rpc("record_visit");
  if (error) return rpcError(error);
  return data === "ok" ? ok({ ok: true }) : fail("Access required", data === "unauthenticated" ? 401 : 403);
}
