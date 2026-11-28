import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

/** Admin-only (the middleware and the database both enforce it). Today: the CBSE Class 12 exam date used by the countdown. */
export async function GET() {
  const { data, error } = await createClient().rpc("admin_get_exam_date");
  if (error) return rpcError(error);
  return ok({ examDate: (data as string | null) ?? null });
}

/** Body: { examDate: "YYYY-MM-DD" | null }. null clears it, and the countdown is then left out of reminders. */
export async function PUT(req: Request) {
  let v: unknown;
  try { v = (await req.json())?.examDate; } catch { return fail("Invalid request", 400); }
  if (v !== null && !(typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)))) return fail("Enter a valid date", 400);
  const { error } = await createClient().rpc("admin_set_exam_date", { p_date: v });
  if (error) return rpcError(error);
  return ok({ ok: true, examDate: v });
}
