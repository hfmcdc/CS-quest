import { randomInt } from "node:crypto";
import type { StudySubject } from "@/lib/access";
import { TEST_QUESTIONS, FORMAT_INFO, type TestFormat } from "./config";
import type { ClientQuestion, TestBank, TestQuestion } from "./types";

/** SERVER ONLY. Banks hold the answers, so they are loaded lazily and only from route handlers. */
const LOADERS: Record<StudySubject, () => Promise<{ BANK: TestBank }>> = {
  physics: () => import("./banks/physics"),
  chemistry: () => import("./banks/chemistry"),
  maths: () => import("./banks/maths"),
  computer: () => import("./banks/computer"),
  biology: () => import("./banks/biology"),
};

/** A question is usable only if it is well formed; bad ones are skipped rather than served. */
export function isValidQuestion(q: TestQuestion): boolean {
  return !!q && typeof q.id === "string" && q.id.length > 0 && q.id.length <= 64 && typeof q.q === "string" && q.q.trim().length > 0
    && Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 6
    && q.options.every((o) => typeof o === "string" && o.trim().length > 0) && new Set(q.options).size === q.options.length
    && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length;
}

export async function getChapterQuestions(subject: StudySubject, chapter: string): Promise<TestQuestion[]> {
  const { BANK } = await LOADERS[subject]();
  const seen = new Set<string>();
  return (BANK[chapter] ?? []).filter((q) => {
    if (!isValidQuestion(q) || seen.has(q.id)) return false;
    seen.add(q.id);
    return true;
  });
}

export async function chapterCounts(subject: StudySubject): Promise<Record<string, number>> {
  const { BANK } = await LOADERS[subject]();
  const out: Record<string, number> = {};
  for (const id of Object.keys(BANK)) out[id] = (await getChapterQuestions(subject, id)).length;
  return out;
}

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Picks 40 questions at random and shuffles each question's options. Returns the client-safe payload and the private key. */
export function buildAttempt(bank: TestQuestion[], _format: TestFormat) {
  const picked = shuffle(bank).slice(0, TEST_QUESTIONS);
  const payload: ClientQuestion[] = [];
  const key: Record<string, { a: number; n: number; w: string }> = {};
  for (const q of picked) {
    const order = q.fixedOrder ? q.options.map((_, i) => i) : shuffle(q.options.map((_, i) => i));
    payload.push({ id: q.id, q: q.q, options: order.map((i) => q.options[i]), ...(q.show ? { show: q.show } : {}), ...(q.mono ? { mono: true } : {}) });
    key[q.id] = { a: order.indexOf(q.answer), n: q.options.length, w: q.why ?? "" };
  }
  const f = FORMAT_INFO[_format];
  return { payload, key, marksCorrect: f.correct, marksWrong: f.wrong };
}
