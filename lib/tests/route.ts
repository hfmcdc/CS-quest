import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail } from "@/lib/api";

/**
 * Shared guard for the student test routes. The browser's session is verified with Supabase (getUser validates the token),
 * and the verified user id is what gets passed to the database. The student test functions are executable only by the
 * service role, so nothing the browser sends can name a different user, score, key or clock.
 */
export async function testContext() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: fail("Unauthorized", 401) } as const;
  const svc = createAdminClient();
  if (!svc) return { error: fail("Tests are not set up yet. The server needs SUPABASE_SERVICE_ROLE_KEY.", 503) } as const;
  return { user, svc, supabase } as const;
}
