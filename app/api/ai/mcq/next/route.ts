import type { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateBatch } from "@/lib/ai/generate";
import { aiChapter, isAISubject } from "@/lib/ai/syllabus";
import { loadChapterState, pickNext, publicItem, requireStudent } from "@/lib/ai/practice";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Next AI question for the signed-in student. ?subject=biology&chapter=evolution
 *  Order: saved question at the student's level -> new batch (daily limits apply) -> nearest saved level. */
export async function GET(request: NextRequest) {
  const who = await requireStudent();
  if ("error" in who) return who.error;

  const subject = request.nextUrl.searchParams.get("subject") ?? "";
  const chapter = request.nextUrl.searchParams.get("chapter") ?? "";
  if (!isAISubject(subject) || !aiChapter(subject, chapter)) return fail("Invalid request", 400);

  const db = createAdminClient();
  if (!db) return fail("Something went wrong", 503);

  let state = await loadChapterState(db, who.userId, subject, chapter);
  if (!state) return fail("Something went wrong", 500);

  let next = pickNext(state, true);
  let note: string | undefined;
  if (!next) {
    const made = await generateBatch(who.userId, subject, chapter, state.level);
    if (made.ok) {
      state = (await loadChapterState(db, who.userId, subject, chapter)) ?? state;
      next = pickNext(state, true);
    } else {
      note = ["user_limit", "app_limit", "busy"].includes(made.problem) ? made.problem : "error";
    }
  }
  if (!next) next = pickNext(state, false); // nothing new at this level: use the nearest saved one

  if (!next) return ok({ status: "none", level: state.level, reason: note ?? "no_questions" });
  return ok({ status: "ready", level: state.level, item: publicItem(next) });
}
