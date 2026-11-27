import { createClient } from "@/lib/supabase/server";
import { STUDY_SUBJECTS } from "@/lib/access";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);

  let raw: unknown;
  try { raw = (await req.json())?.seconds; } catch { return fail("Invalid request", 400); }
  if (!raw || typeof raw !== "object") return fail("Invalid request", 400);

  // Keep only known subjects with sane whole-number values. The database applies its own wall-clock cap on top.
  const seconds: Record<string, number> = {};
  for (const s of STUDY_SUBJECTS) {
    const v = Number((raw as Record<string, unknown>)[s]);
    if (Number.isFinite(v) && v > 0) seconds[s] = Math.min(Math.floor(v), 65);
  }

  const { data, error } = await supabase.rpc("record_activity", { p_seconds: seconds });
  if (error) return rpcError(error);
  if (data === "ok") return ok({ ok: true });
  return fail("Access required", data === "unauthenticated" ? 401 : 403);
}
