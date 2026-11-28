import type { ChemLevel } from "../chemistry/types";
import type { BioCard, BioQuestion, BioSection } from "./types";

/** The four conventional Assertion–Reason options. The practice screen keeps this order instead of shuffling it. */
export const AR = [
  "Both A and R are true and R is the correct explanation of A",
  "Both A and R are true but R is not the correct explanation of A",
  "A is true but R is false",
  "A is false but R is true",
] as const;

/**
 * Per-chapter builders, so a chapter file is just content.
 *   q  = practice MCQ     (answer is the INDEX of the correct option)
 *   x  = challenge MCQ    (conceptual, case-based)
 *   ar = challenge Assertion–Reason (answer is 0-3 into AR)
 *   c  = flashcard
 * Ids are prefixed with the chapter slug so they are unique across the whole subject (progress tracking relies on that).
 */
export function chapterKit(slug: string) {
  let nq = 0, nx = 0, nc = 0;
  /** Moves the correct option to a position that cycles with the question number, so the answer key is evenly spread (the screens shuffle anyway). */
  const place = (options: string[], a: number, n: number): string[] => {
    const rest = options.filter((_, i) => i !== a);
    rest.splice((n * 3 + 1) % options.length, 0, options[a]);
    return rest;
  };
  const q = (tag: string, level: ChemLevel, text: string, options: string[], a: number, why: string, hint: string): BioQuestion =>
    ({ id: `bio-${slug}-q${++nq}`, tag, level, text, options: place(options, a, nq), answer: options[a], why, hint });
  const x = (tag: string, level: ChemLevel, text: string, options: string[], a: number, why: string, hint: string): BioQuestion =>
    ({ id: `bio-${slug}-x${++nx}`, tag, level, text, options: place(options, a, nx), answer: options[a], why, hint, challenge: true });
  const ar = (tag: string, assertion: string, reason: string, a: 0 | 1 | 2 | 3, why: string, hint: string): BioQuestion =>
    ({ id: `bio-${slug}-x${++nx}`, tag, level: 3, text: `Assertion (A): ${assertion}\nReason (R): ${reason}`, options: [...AR], answer: AR[a], why, hint, challenge: true });
  const c = (tag: string, front: string, back: string): BioCard => ({ id: `bio-${slug}-c${++nc}`, tag, front, back });
  return { q, x, ar, c };
}

export const concepts = (title: string, items: [string, string][]): BioSection =>
  ({ kind: "concepts", title, items: items.map(([label, body]) => ({ label, body })) });
export const mistakes = (title: string, items: string[]): BioSection =>
  ({ kind: "mistakes", title, items: items.map((body) => ({ body })) });
export const table = (title: string, head: string[], rows: string[][], note?: string): BioSection =>
  ({ kind: "table", title, head, rows, note });
