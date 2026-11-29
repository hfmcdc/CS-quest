import type { NextRequest } from "next/server";
import { ok, fail } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateBatch } from "@/lib/ai/generate";
import { aiChapter, isAISubject } from "@/lib/ai/syllabus";
import { loadChapterState, requireStudent } from "@/lib/ai/practice";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Called quietly by the practice screen while the student answers. Writes new questions for their level.
 *  Same login check, daily limits and chapter lock as everything else. */
export async function POST(request: NextRequest) {
  const who = await requireStudent();
  if ("error" in who) return who.error;

  const subject = request.nextUrl.searchParams.get("subject") ?? "";
  const chapter = request.nextUrl.searchParams.get("chapter") ?? "";
  if (!isAISubject(subject) || !aiChapter(subject, chapter)) return fail("Invalid request", 400);

  const db = createAdminClient();
  if (!db) return fail("Something went wrong", 503);
  const state = await loadChapterState(db, who.userId, subject, chapter);
  if (!state) return fail("Something went wrong", 500);

  const made = await generateBatch(who.userId, subject, chapter, state.level);
  return ok({ status: made.ok ? "done" : made.problem });
}
