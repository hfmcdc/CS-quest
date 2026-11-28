import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError } from "@/lib/api";
import { B64URL_RE } from "@/lib/reminders";

export const dynamic = "force-dynamic";

/** Saves this browser's push subscription (created only after the student agreed to the permission prompt). */
export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);

  let b: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  try { b = await req.json(); } catch { return fail("Invalid request", 400); }
  const endpoint = b.endpoint, p256dh = b.keys?.p256dh, auth = b.keys?.auth;
  if (typeof endpoint !== "string" || typeof p256dh !== "string" || typeof auth !== "string") return fail("Invalid request", 400);
  if (!/^https:\/\/[^\s]{10,1990}$/.test(endpoint) || !B64URL_RE.test(p256dh) || !B64URL_RE.test(auth)) return fail("Invalid request", 400);

  const { data, error } = await supabase.rpc("save_push_subscription", { p_endpoint: endpoint, p_p256dh: p256dh, p_auth: auth });
  if (error) return rpcError(error);
  return data === "ok" ? ok({ ok: true }) : fail("Access required", data === "unauthenticated" ? 401 : 403);
}

export async function DELETE(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Unauthorized", 401);
  let endpoint: unknown;
  try { endpoint = (await req.json())?.endpoint; } catch { return fail("Invalid request", 400); }
  if (typeof endpoint !== "string" || endpoint.length > 2000) return fail("Invalid request", 400);
  const { error } = await supabase.rpc("remove_push_subscription", { p_endpoint: endpoint });
  if (error) return rpcError(error);
  return ok({ ok: true });
}
