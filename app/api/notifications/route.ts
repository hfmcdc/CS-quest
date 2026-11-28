import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

/** The student's notification list for the bell (admin announcements + their own reminders). */
export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  const { data, error } = await supabase.rpc("my_notifications");
  if (error) return rpcError(error);
  return ok({ items: Array.isArray(data) ? data : [] });
}

/** Opening the bell marks everything read. */
export async function POST() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  const { error } = await supabase.rpc("mark_notifications_read");
  if (error) return rpcError(error);
  return ok({ ok: true });
}
