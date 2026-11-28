import { createClient } from "@/lib/supabase/server";
import { fail, ok } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return ok({ state: "anonymous" });
  const { data, error } = await supabase.rpc("my_access_state");
  if (error || !data) return fail("Unavailable", 503);
  return ok({ ...(data as object), email: user.email ?? null, name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? null, avatar: user.user_metadata?.avatar_url ?? user.user_metadata?.picture ?? null });
}
