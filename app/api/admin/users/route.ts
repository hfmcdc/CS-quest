import { createClient } from "@/lib/supabase/server";
import { computeStats, type DailyRow } from "@/lib/stats";
import { ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

type UserRow = {
  id: string; email: string; full_name: string | null; avatar_url: string | null; status: string; blocked_reason: string | null;
  access_started_at: string | null; redeemed_at: string | null; last_active_at: string | null; created_at: string; is_admin: boolean;
  total_seconds: number; today_seconds: number;
};

export async function GET() {
  const supabase = createClient();
  const [users, acts] = await Promise.all([supabase.rpc("admin_list_users"), supabase.rpc("admin_activity", { p_user: null })]);
  if (users.error) return rpcError(users.error);
  if (acts.error) return rpcError(acts.error);

  const byUser = new Map<string, DailyRow[]>();
  for (const r of (acts.data ?? []) as { user_id: string; day: string; subject: string; active_seconds: number }[]) {
    const list = byUser.get(r.user_id) ?? [];
    list.push({ day: r.day, subject: r.subject, seconds: r.active_seconds });
    byUser.set(r.user_id, list);
  }

  return ok({
    users: ((users.data ?? []) as UserRow[]).map((u) => {
      const s = computeStats(byUser.get(u.id) ?? []);
      return {
        id: u.id, email: u.email, name: u.full_name, avatar: u.avatar_url, status: u.status, reason: u.blocked_reason,
        isAdmin: u.is_admin, redeemedAt: u.redeemed_at, lastActiveAt: u.last_active_at, createdAt: u.created_at,
        totalSeconds: s.totalSeconds, todaySeconds: s.todaySeconds, weekSeconds: s.weekSeconds,
        currentStreak: s.currentStreak, longestStreak: s.longestStreak,
      };
    }),
  });
}
