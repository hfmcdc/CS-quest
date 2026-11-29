import type { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateBatch } from "@/lib/ai/generate";
import { aiChapter, isAISubject } from "@/lib/ai/syllabus";
import { loadChapterState, openCount, pickNext, publicItem, requireStudent } from "@/lib/ai/practice";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Next AI question. ?subject=biology&chapter=evolution
 *  FAST: a saved question is returned straight away (own level first, then the nearest).
 *  Only if the student has NOTHING unanswered left does it write a new batch while they wait.
 *  "refill: true" tells the screen to ask for new questions in the background. */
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

  let next = pickNext(state, true) ?? pickNext(state, false);
  let note: string | undefined;
  if (!next) {
    const made = await generateBatch(who.userId, subject, chapter, state.level);
    if (made.ok) {
      state = (await loadChapterState(db, who.userId, subject, chapter)) ?? state;
      next = pickNext(state, true) ?? pickNext(state, false);
    } else {
      note = ["user_limit", "app_limit", "busy"].includes(made.problem) ? made.problem : "error";
    }
  }
  if (!next) return ok({ status: "none", level: state.level, reason: note ?? "no_questions" });

  const left = openCount(state, state.level) - (next.difficulty === state.level ? 1 : 0);
  return ok({ status: "ready", level: state.level, item: publicItem(next), refill: left < 2 });
}
