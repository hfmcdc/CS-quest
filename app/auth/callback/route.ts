import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Google sends the browser back here with a one-time code, which is exchanged for a session cookie. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Confirm the account is usable before entering the app, so a setup problem shows a message instead of an endless bounce.
      const { data, error: stateError } = await supabase.rpc("my_access_state");
      const state = (data as { state?: string } | null)?.state;
      if (stateError || !state || state === "pending" || state === "anonymous") return NextResponse.redirect(`${origin}/signup?auth=setup`);
      return NextResponse.redirect(`${origin}/`);
    }
  }
  return NextResponse.redirect(`${origin}/signup?auth=failed`);
}
