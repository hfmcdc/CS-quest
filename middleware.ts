import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { resolveAccess, withCookies } from "@/lib/supabase/middleware";

/**
 * The gate. Runs on the server before ANY page or API route is served (Vercel runs it ahead of the static cache),
 * so access is enforced here and in the database, never only in the browser.
 *
 *   anonymous / pending  -> only /premium (the code page) and the sign-in routes
 *   blocked              -> only /blocked
 *   active               -> the whole app (not /admin)
 *   admin                -> everything
 */
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)"],
};

const json = (body: object, status: number) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");

  // Fail closed: without a configured backend nothing is served.
  if (!supabaseConfigured()) {
    return new NextResponse("CS Quest: Supabase environment variables are missing. See SETUP.md.", { status: 503 });
  }

  const { info, failed, getResponse } = await resolveAccess(request);
  const pass = () => getResponse();
  const go = (to: string) => withCookies(getResponse(), NextResponse.redirect(new URL(to, request.url)));
  const deny = (status: number, error: string) => withCookies(getResponse(), json({ error }, status));

  if (failed) return isApi ? deny(503, "Access check unavailable") : new NextResponse("Access check unavailable. Please try again in a moment.", { status: 503 });

  // Sign-in plumbing and the two self-checking endpoints are reachable by any visitor (each validates the user itself).
  if (pathname.startsWith("/auth/") || pathname === "/api/me" || pathname === "/api/redeem") return pass();

  const { state } = info;

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (state === "admin") return pass();
    return isApi ? deny(403, "Forbidden") : go(state === "active" ? "/" : state === "blocked" ? "/blocked" : "/premium");
  }

  if (state === "admin") return pass();

  if (state === "active") {
    return pathname === "/premium" || pathname === "/blocked" ? go("/") : pass();
  }

  if (state === "blocked") {
    if (pathname === "/blocked") return pass();
    return isApi ? deny(403, "Access paused") : go("/blocked");
  }

  // anonymous or pending (signed in, no code redeemed yet)
  if (pathname === "/premium") return pass();
  return isApi ? deny(state === "anonymous" ? 401 : 403, "Access code required") : go("/premium");
}
