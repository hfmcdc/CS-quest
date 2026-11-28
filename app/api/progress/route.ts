import { createClient } from "@/lib/supabase/server";
import { STUDY_SUBJECTS } from "@/lib/access";
import { fail, ok, rpcError } from "@/lib/api";
import { getRegistry } from "@/lib/progress/registry";
import { computeProgress, type ProgressRow } from "@/lib/progress/compute";

export const dynamic = "force-dynamic";

/** The signed-in student's completion per subject. */
export async function GET() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  const [reg, rows] = await Promise.all([getRegistry(), supabase.rpc("my_progress_items")]);
  if (rows.error) return rpcError(rows.error);
  return ok({ subjects: computeProgress(reg, (rows.data ?? []) as ProgressRow[]) });
}

/** Records completed items. Every id is checked against the real question bank first; anything unknown is silently dropped. */
export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);

  let raw: unknown;
  try { raw = (await req.json())?.items; } catch { return fail("Invalid request", 400); }
  if (!Array.isArray(raw)) return fail("Invalid request", 400);

  const reg = await getRegistry();
  const items: { s: string; k: string; i: string }[] = [];
  for (const it of raw.slice(0, 60)) {
    const { s, k, i } = (it ?? {}) as { s?: string; k?: string; i?: string };
    if (typeof s !== "string" || typeof i !== "string" || (k !== "q" && k !== "c")) continue;
    if (!(STUDY_SUBJECTS as readonly string[]).includes(s)) continue;
    if (reg.valid[s as keyof typeof reg.valid][k].has(i)) items.push({ s, k, i });
  }
  if (!items.length) return ok({ ok: true, saved: 0 });

  const { data, error } = await supabase.rpc("record_progress", { p_items: items });
  if (error) return rpcError(error);
  if (data === "ok") return ok({ ok: true, saved: items.length });
  return fail("Access required", data === "unauthenticated" ? 401 : 403);
}
