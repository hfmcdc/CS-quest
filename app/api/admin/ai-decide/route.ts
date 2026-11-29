import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const reply = (body: object, status: number) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Admin only. Same as the review decision, but it tells you exactly what went wrong. { item_id, decision: "keep" | "remove" } */
export async function POST(req: Request) {
  const supabase = createClient();
  const [{ data: { user } }, { data: access }] = await Promise.all([supabase.auth.getUser(), supabase.rpc("my_access_state")]);
  if (!user || (access as { state?: string } | null)?.state !== "admin") return reply({ error: "Not admin", step: "login" }, 403);

  let body: { item_id?: unknown; decision?: unknown };
  try { body = await req.json(); } catch { return reply({ error: "Bad request body", step: "body" }, 400); }
  const { item_id: id, decision } = body;
  if (typeof id !== "string" || (decision !== "keep" && decision !== "remove")) return reply({ error: "Bad item_id or decision", step: "check", got: { id, decision } }, 400);

  const db = createAdminClient();
  if (!db) return reply({ error: "SUPABASE_SERVICE_ROLE_KEY is missing on the server", step: "key" }, 500);

  const { data, error } = await db.from("ai_items")
    .update({ admin_decision: decision, is_hidden: decision === "remove" })
    .eq("id", id).select("id, admin_decision, is_hidden");
  if (error) return reply({ error: error.message, code: error.code, hint: error.hint, details: error.details, step: "update" }, 500);
  if (!data?.length) return reply({ error: "No row matched that id", step: "match" }, 404);
  return reply({ ok: true, row: data[0] }, 200);
}
