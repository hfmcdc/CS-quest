// SERVER ONLY. Student side of AI MCQs: login check, difficulty rule, choosing the next saved question.
import type { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { fail } from "@/lib/api";
import { AI_PRACTICE_FOR_STUDENTS } from "./flags";
import type { MCQ } from "./mcq";

export type Level = 1 | 2 | 3;
export const START_LEVEL: Level = 2; // a new student starts at medium

/** 3 correct in a row = one level harder. 2 wrong in a row = one level easier. Oldest answer first. */
export function replayLevel(results: boolean[]): Level {
  let level: Level = START_LEVEL;
  let right = 0;
  let wrong = 0;
  for (const correct of results) {
    if (correct) {
      right++; wrong = 0;
      if (right === 3) { level = Math.min(3, level + 1) as Level; right = 0; }
    } else {
      wrong++; right = 0;
      if (wrong === 2) { level = Math.max(1, level - 1) as Level; wrong = 0; }
    }
  }
  return level;
}

/** Only signed-in students with access (or the admin) may use AI practice. */
export async function requireStudent(): Promise<{ userId: string } | { error: NextResponse }> {
  const supabase = createClient();
  const [{ data: { user } }, { data: access }] = await Promise.all([supabase.auth.getUser(), supabase.rpc("my_access_state")]);
  if (!user) return { error: fail("Unauthorized", 401) };
  const state = (access as { state?: string } | null)?.state;
  if (state !== "active" && state !== "admin") return { error: fail("Access required", 403) };
  // Until the switch in flags.ts is turned on, only the admin may use AI practice, even by typing the address.
  if (!AI_PRACTICE_FOR_STUDENTS && state !== "admin") return { error: fail("Not available yet", 403) };
  return { userId: user.id };
}

type Db = NonNullable<ReturnType<typeof createAdminClient>>;
export interface StoredItem { id: string; difficulty: number; is_hidden: boolean; body: MCQ }
export interface ChapterState { items: StoredItem[]; attempted: Set<string>; level: Level }

/** The saved questions of one chapter, what this student already answered, and their current level. */
export async function loadChapterState(db: Db, userId: string, subject: string, chapter: string): Promise<ChapterState | null> {
  const items = await db.from("ai_items").select("id, difficulty, is_hidden, body")
    .eq("subject", subject).eq("kind", "mcq").eq("chapter", chapter)
    .order("created_at", { ascending: true }).limit(1000);
  if (items.error) return null;
  const attempts = await db.from("ai_attempts").select("item_id, correct, answered_at")
    .eq("user_id", userId).order("answered_at", { ascending: false }).limit(500);
  if (attempts.error) return null;

  const list = (items.data ?? []) as StoredItem[];
  const ids = new Set(list.map((i) => i.id));
  const mine = ((attempts.data ?? []) as { item_id: string; correct: boolean }[]).filter((a) => ids.has(a.item_id)).reverse();
  return { items: list, attempted: new Set(mine.map((a) => a.item_id)), level: replayLevel(mine.map((a) => a.correct)) };
}

/** Next unanswered, visible question. exactOnly = only the student's current level. Otherwise the nearest level. */
export function pickNext(state: ChapterState, exactOnly: boolean): StoredItem | null {
  const open = state.items.filter((i) => !i.is_hidden && !state.attempted.has(i.id));
  const pool = exactOnly ? open.filter((i) => i.difficulty === state.level) : open;
  if (!pool.length) return null;
  const gap = (i: StoredItem) => Math.abs(i.difficulty - state.level);
  const best = Math.min(...pool.map(gap));
  const nearest = pool.filter((i) => gap(i) === best);
  return nearest[Math.floor(Math.random() * nearest.length)];
}

/** What the browser may see BEFORE answering: no answer, no explanation. */
export const publicItem = (i: StoredItem) => ({ id: i.id, topic: i.body.topic, difficulty: i.difficulty, question: i.body.question, options: i.body.options });
