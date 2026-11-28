import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

/** In-app fallback: today's reminder that could not be shown as a notification (or null). */
export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  const { data, error } = await supabase.rpc("my_pending_reminder");
  if (error) return rpcError(error);
  return ok({ reminder: data ?? null });
}

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  let b: { kind?: unknown; day?: unknown };
  try { b = await req.json(); } catch { return fail("Invalid request", 400); }
  if ((b.kind !== "morning" && b.kind !== "evening") || typeof b.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(b.day)) return fail("Invalid request", 400);
  const { error } = await supabase.rpc("dismiss_reminder", { p_kind: b.kind, p_day: b.day });
  if (error) return rpcError(error);
  return ok({ ok: true });
}
