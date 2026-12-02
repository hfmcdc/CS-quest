import { createClient } from "@/lib/supabase/server";
import { ok, rpcError } from "@/lib/api";
import { chapterTitle } from "@/lib/tests/chapters";
import type { StudySubject } from "@/lib/access";

export const dynamic = "force-dynamic";

/** Flagged attempts for the admin's integrity panel. The database function re-checks is_admin(). */
export async function GET() {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("admin_list_test_incidents");
  if (error) return rpcError(error);
  const rows = ((data ?? []) as { subject: StudySubject; chapter: string }[]).map((r) => ({ ...r, chapterTitle: chapterTitle(r.subject, r.chapter) }));
  return ok({ incidents: rows });
}
