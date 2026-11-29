import { ok, fail, UUID_RE } from "@/lib/api";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAISubject } from "@/lib/ai/syllabus";
import { loadChapterState, requireStudent } from "@/lib/ai/practice";
import type { MCQ } from "@/lib/ai/mcq";

export const dynamic = "force-dynamic";

/** Body: { item_id, choice } where choice is 0 to 3. The answer is checked HERE, so the browser never gets it early. */
export async function POST(req: Request) {
  const who = await requireStudent();
  if ("error" in who) return who.error;

  let itemId: unknown, choice: unknown;
  try { ({ item_id: itemId, choice } = await req.json()); } catch { return fail("Invalid request", 400); }
  if (typeof itemId !== "string" || !UUID_RE.test(itemId) || typeof choice !== "number" || ![0, 1, 2, 3].includes(choice)) {
    return fail("Invalid request", 400);
  }

  const db = createAdminClient();
  if (!db) return fail("Something went wrong", 503);

  const found = await db.from("ai_items").select("id, subject, chapter, kind, body").eq("id", itemId).maybeSingle();
  if (found.error) return fail("Something went wrong", 500);
  const item = found.data as { id: string; subject: string; chapter: string; kind: string; body: MCQ } | null;
  if (!item || item.kind !== "mcq" || !isAISubject(item.subject)) return fail("Not found", 404);

  // One recorded attempt per student per question. A repeat just shows the saved result.
  const before = await db.from("ai_attempts").select("correct").eq("user_id", who.userId).eq("item_id", item.id).maybeSingle();
  if (before.error) return fail("Something went wrong", 500);
  let correct = (before.data as { correct: boolean } | null)?.correct;
  if (correct === undefined) {
    correct = choice === item.body.answer;
    const saved = await db.from("ai_attempts").insert({ user_id: who.userId, item_id: item.id, correct });
    if (saved.error && saved.error.code !== "23505") return fail("Something went wrong", 500);
  }

  const state = await loadChapterState(db, who.userId, item.subject, item.chapter);
  return ok({ correct, answer: item.body.answer, explanation: item.body.explanation, level: state?.level ?? null });
}
