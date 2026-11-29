import { createClient } from "@/lib/supabase/server";
import { fail, ok } from "@/lib/api";
import { AIError, askAI } from "@/lib/ai/provider";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Admin-only connection test: open /api/admin/ai-test. Each visit uses one AI call. */
export async function GET() {
  // middleware.ts already blocks non-admins; this is a second check.
  const { data: access } = await createClient().rpc("my_access_state");
  if ((access as { state?: string } | null)?.state !== "admin") return fail("Forbidden", 403);

  try {
    const reply = await askAI("Reply only with JSON.", 'Return exactly this JSON: {"status":"ready"}', 512);
    return ok({ connected: true, reply: reply.data, model: reply.model, tokens: reply.tokens });
  } catch (e) {
    const err = e instanceof AIError ? e : null;
    return ok({ connected: false, problem: err?.code ?? "unknown", providerStatus: err?.status ?? null });
  }
}
