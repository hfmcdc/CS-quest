import { fail, ok, rpcError } from "@/lib/api";
import { testContext } from "@/lib/tests/route";
import { testChapters } from "@/lib/tests/chapters";
import { buildAttempt, getChapterQuestions } from "@/lib/tests/server";
import { TEST_MINUTES, TEST_QUESTIONS, isFormat, isTestSubject } from "@/lib/tests/config";
import { biologyLocked } from "@/lib/launch";

export const dynamic = "force-dynamic";

/** Creates an attempt. Questions are chosen, shuffled and keyed on the server; the 35-minute deadline is stamped by the database clock. */
export async function POST(req: Request) {
  const ctx = await testContext();
  if ("error" in ctx) return ctx.error;
  const { user, svc, supabase } = ctx;

  let body: { subject?: unknown; chapter?: unknown; format?: unknown };
  try { body = await req.json(); } catch { return fail("Invalid request", 400); }
  const { subject, chapter, format } = body;
  if (!isTestSubject(subject) || typeof chapter !== "string" || !isFormat(format)) return fail("Invalid request", 400);
  if (!testChapters(subject).some((c) => c.id === chapter)) return fail("Unknown chapter", 400);

  if (subject === "biology" && biologyLocked()) {
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin !== true) return fail("Biology tests open when Biology launches.", 403);
  }

  const bank = await getChapterQuestions(subject, chapter);
  if (bank.length < TEST_QUESTIONS) return fail("This chapter's test is not available yet.", 409);

  const built = buildAttempt(bank, format);
  const { data, error } = await svc.rpc("test_start", {
    p_user: user.id, p_subject: subject, p_chapter: chapter, p_format: format,
    p_payload: built.payload, p_key: built.key, p_minutes: TEST_MINUTES, p_mc: built.marksCorrect, p_mw: built.marksWrong,
  });
  if (error) return rpcError(error);
  const r = data as { error?: string; attemptId?: string; until?: string };
  if (r.error === "exists") return ok({ attemptId: r.attemptId, existing: true });
  if (r.error === "restricted") return fail("Your account is restricted until " + r.until, 403);
  if (r.error === "rate_limited") return fail("You have started too many tests today. Try again tomorrow.", 429);
  if (r.error) return fail("You can't start a test right now.", 403);
  return ok({ attemptId: r.attemptId });
}
