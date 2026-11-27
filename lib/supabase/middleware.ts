import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { AccessInfo } from "@/lib/access";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

type CookieToSet = { name: string; value: string; options: CookieOptions };

/**
 * Refreshes the auth cookie and asks the database (as the signed-in user) what access they have.
 * `getUser()` validates the token with Supabase on every call, so a forged or stale cookie is rejected.
 */
export async function resolveAccess(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list: CookieToSet[]) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  let info: AccessInfo = { state: "anonymous" };
  let failed = false;
  if (user) {
    const { data, error } = await supabase.rpc("my_access_state");
    if (error || !data) failed = true; else info = data as AccessInfo;
  }
  return { info, failed, getResponse: () => response };
}

/** Copy refreshed auth cookies onto a redirect / JSON response so the session is not lost. */
export function withCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((c) => to.cookies.set(c));
  to.headers.set("Cache-Control", "no-store");
  return to;
}
