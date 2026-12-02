import { ok, rpcError } from "@/lib/api";
import { testContext } from "@/lib/tests/route";
import { testChapters } from "@/lib/tests/chapters";
import { chapterCounts } from "@/lib/tests/server";
import { TEST_QUESTIONS, TEST_SUBJECTS, TEST_SUBJECT_LABEL, TEST_MINUTES } from "@/lib/tests/config";
import { biologyLocked } from "@/lib/launch";

export const dynamic = "force-dynamic";

/** Subjects, chapters and how many questions each chapter has (never the questions themselves), plus any unfinished attempt. */
export async function GET() {
  const ctx = await testContext();
  if ("error" in ctx) return ctx.error;
  const { user, svc, supabase } = ctx;

  const [adminRes, active] = await Promise.all([supabase.rpc("is_admin"), svc.rpc("test_active", { p_user: user.id })]);
  if (active.error) return rpcError(active.error);
  const isAdmin = adminRes.data === true;

  const subjects = await Promise.all(TEST_SUBJECTS.map(async (id) => {
    const counts = await chapterCounts(id);
    return {
      id, label: TEST_SUBJECT_LABEL[id], locked: id === "biology" && biologyLocked() && !isAdmin,
      chapters: testChapters(id).map((c) => ({ id: c.id, title: c.title, count: counts[c.id] ?? 0, available: (counts[c.id] ?? 0) >= TEST_QUESTIONS })),
    };
  }));
  return ok({ subjects, minutes: TEST_MINUTES, questions: TEST_QUESTIONS, activeAttemptId: (active.data as { attemptId: string | null } | null)?.attemptId ?? null });
}
