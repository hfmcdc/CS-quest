import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError } from "@/lib/api";
import { IANA_TZ_RE } from "@/lib/reminders";

export const dynamic = "force-dynamic";

/** The signed-in student's reminder settings (plus the admin-set exam date, if any). */
export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  const { data, error } = await supabase.rpc("my_reminder_prefs");
  if (error) return rpcError(error);
  return ok((data ?? {}) as object);
}

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return fail("Invalid request", 400); }
  if (typeof b.morning !== "boolean" || typeof b.evening !== "boolean") return fail("Invalid request", 400);
  const tz = typeof b.timezone === "string" && IANA_TZ_RE.test(b.timezone) ? b.timezone : null;

  const { data, error } = await supabase.rpc("set_reminder_prefs", { p_morning: b.morning, p_evening: b.evening, p_tz: tz });
  if (error) return rpcError(error);
  if (data === "ok") return ok({ ok: true });
  return fail(data === "bad_request" ? "Invalid request" : "Access required", data === "bad_request" ? 400 : data === "unauthenticated" ? 401 : 403);
}

/** Travel / daylight changes: only the timezone is updated. */
export async function PATCH(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  let tz: unknown;
  try { tz = (await req.json())?.timezone; } catch { return fail("Invalid request", 400); }
  if (typeof tz !== "string" || !IANA_TZ_RE.test(tz)) return fail("Invalid request", 400);
  const { data, error } = await supabase.rpc("sync_reminder_timezone", { p_tz: tz });
  if (error) return rpcError(error);
  return data === "ok" ? ok({ ok: true }) : fail("Invalid request", 400);
}
