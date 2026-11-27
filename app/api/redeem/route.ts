import { createClient } from "@/lib/supabase/server";
import { fail, ok, rpcError } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail("Sign in with Google first.", 401);

  let code = "";
  try { code = String((await req.json())?.code ?? ""); } catch { return fail("Invalid request.", 400); }
  if (!code.trim() || code.length > 40) return fail("Enter your access code.", 400);

  const { data, error } = await supabase.rpc("redeem_code", { p_code: code });
  if (error) return rpcError(error);

  switch (data as string) {
    case "ok":
    case "already_active": return ok({ ok: true });
    case "locked": return fail("Too many wrong attempts. Try again in 15 minutes.", 429);
    case "blocked": return fail("Your access is paused. Contact the admin.", 403);
    case "unauthenticated": return fail("Sign in with Google first.", 401);
    default: return fail("That code is invalid, expired or already used.", 400);
  }
}
