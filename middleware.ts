import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfigured } from "@/lib/supabase/env";
import { resolveAccess, withCookies } from "@/lib/supabase/middleware";
import { biologyLocked, isBiologyPath } from "@/lib/launch";

/**
 * The gate. Runs on the server before ANY page or API route is served (Vercel runs it ahead of the static cache),
 * so access is enforced here and in the database, never only in the browser.
 *
 *   anonymous / pending  -> a guest: may look at the home, Learn, Test and subject lists; every screen that holds learning content
 *                           or a test is shown as a blurred "Sign in to unlock" page (/locked). All data (API) stays closed.
 *   blocked              -> only /blocked
 *   active               -> the whole app (not /admin)
 *   admin                -> everything
 */
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)"],
};

/** Pages a visitor can look at without signing in: the lists only. */
const GUEST_OPEN = new Set(["/", "/learn", "/test", "/computer", "/maths", "/chemistry", "/physics", "/biology"]);

const json = (body: object, status: number) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");

  // Fail closed: without a configured backend nothing is served.
  if (!supabaseConfigured()) {
    return new NextResponse("CS Quest: Supabase environment variables are missing. See SETUP.md.", { status: 503 });
  }

  // Public legal pages: Google consent-screen review must be able to open these without signing in.
  if (pathname === "/privacy" || pathname === "/terms") return NextResponse.next();

  // The reminder scheduler (Supabase pg_cron) has no login. The route itself rejects anything without the CRON_SECRET.
  if (pathname.startsWith("/api/cron/")) return NextResponse.next();

  const { info, failed, getResponse } = await resolveAccess(request);
  const pass = () => getResponse();
  const go = (to: string) => withCookies(getResponse(), NextResponse.redirect(new URL(to, request.url)));
  const deny = (status: number, error: string) => withCookies(getResponse(), json({ error }, status));

  if (failed) return isApi ? deny(503, "Access check unavailable") : new NextResponse("Access check unavailable. Please try again in a moment.", { status: 503 });

  // Sign-in plumbing and the self-checking /api/me endpoint is reachable by any visitor (each validates the user itself).
  if (pathname.startsWith("/auth/") || pathname === "/api/me") return pass();

  const { state } = info;

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    if (state === "admin") return pass();
    return isApi ? deny(403, "Forbidden") : go(state === "active" ? "/" : state === "blocked" ? "/blocked" : "/signup");
  }

  if (state === "admin") return pass();

  if (state === "active") {
    // Biology launch gate: students see only the countdown until the launch time (admins skip this, above). Unlocks by itself.
    const locked = biologyLocked();
    if (locked && isBiologyPath(pathname)) return go("/biology-soon");
    if (!locked && pathname === "/biology-soon") return go("/biology");
    return pathname === "/signup" || pathname === "/blocked" ? go("/") : pass();
  }

  if (state === "blocked") {
    if (pathname === "/blocked") return pass();
    return isApi ? deny(403, "Access paused") : go("/blocked");
  }

  // anonymous / pending (a guest): the data stays closed, the lists are open, the content is locked.
  if (pathname === "/signup") return pass();
  if (isApi) return deny(state === "anonymous" ? 401 : 403, "Sign in required");
  if (GUEST_OPEN.has(pathname) || pathname === "/locked") return pass();
  // Anything else a guest opens (a chapter, a feature, a test, progress, settings...) shows the blurred unlock page; the address stays the same.
  return withCookies(getResponse(), NextResponse.rewrite(new URL("/locked", request.url)));
}
