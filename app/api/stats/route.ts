import { createClient } from "@/lib/supabase/server";
import { computeStats } from "@/lib/stats";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);

  const [acts, prof] = await Promise.all([supabase.rpc("my_activity"), supabase.rpc("my_profile")]);
  if (acts.error) return rpcError(acts.error);
  const rows = ((acts.data ?? []) as { day: string; subject: string; active_seconds: number }[])
    .map((r) => ({ day: r.day, subject: r.subject, seconds: r.active_seconds }));
  const profile = ((prof.data ?? []) as { full_name: string | null; email: string; last_active_at: string | null }[])[0];
  return ok({
    name: profile?.full_name ?? user.user_metadata?.full_name ?? null,
    email: profile?.email ?? user.email ?? null,
    lastActiveAt: profile?.last_active_at ?? null,
    stats: computeStats(rows),
  });
}
