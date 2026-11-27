import { createClient } from "@/lib/supabase/server";
import { computeStats } from "@/lib/stats";
import { UUID_RE, fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!UUID_RE.test(params.id)) return fail("Not found", 404);
  const supabase = createClient();
  const [users, acts] = await Promise.all([supabase.rpc("admin_list_users"), supabase.rpc("admin_activity", { p_user: params.id })]);
  if (users.error) return rpcError(users.error);
  if (acts.error) return rpcError(acts.error);

  const u = ((users.data ?? []) as { id: string; email: string; full_name: string | null; status: string; blocked_reason: string | null;
    redeemed_at: string | null; last_active_at: string | null; created_at: string; is_admin: boolean }[]).find((x) => x.id === params.id);
  if (!u) return fail("Not found", 404);

  const rows = ((acts.data ?? []) as { day: string; subject: string; active_seconds: number }[])
    .map((r) => ({ day: r.day, subject: r.subject, seconds: r.active_seconds }));
  return ok({
    user: { id: u.id, email: u.email, name: u.full_name, status: u.status, reason: u.blocked_reason, isAdmin: u.is_admin,
            redeemedAt: u.redeemed_at, lastActiveAt: u.last_active_at, createdAt: u.created_at },
    stats: computeStats(rows),
  });
}
