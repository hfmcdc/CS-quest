import { BANK } from "@/lib/questions";
import { FLASHCARDS } from "@/lib/flashcards";
import { QUESTIONS as MATH_QUESTIONS } from "@/lib/maths/questions";
import { MATH_CARDS } from "@/lib/maths/flashcards";
import { CHEM_CHAPTERS } from "@/lib/chemistry/chapters";
import { BIO_CHAPTERS } from "@/lib/biology/chapters";
import { PHYS_CHAPTERS, loadPhysContent } from "@/lib/physics/chapters";
import { STUDY_SUBJECTS, type StudySubject } from "@/lib/access";

/**
 * SERVER ONLY (imports every question bank). The single list of what can be "completed", per subject:
 *   q = a question that can be answered correctly (multiple choice, or a typed answer the app can check)
 *   c = a flashcard that can be flipped
 * The percentages on the dashboards come from this list, and ids sent by the browser are checked against it,
 * so nobody can inflate their progress with made-up ids. Items the app cannot judge (e.g. written answers
 * marked by the student, or Maths' endless random variations) are not in the list, so 100% is always reachable.
 */
export type Kind = "q" | "c";
export interface Registry {
  valid: Record<StudySubject, { q: Set<string>; c: Set<string> }>;
  totals: Record<StudySubject, { q: number; c: number }>;
}

const empty = () => ({ q: new Set<string>(), c: new Set<string>() });

async function build(): Promise<Registry> {
  const valid = Object.fromEntries(STUDY_SUBJECTS.map((s) => [s, empty()])) as Registry["valid"];

  // Computer Science: every question is multiple choice.
  BANK.forEach((q) => valid.computer.q.add(q.id));
  FLASHCARDS.forEach((c) => valid.computer.c.add(c.id));

  // Maths: the fixed bank only. Manually-marked questions cannot be judged by the app, so they are left out.
  MATH_QUESTIONS.forEach((q) => { if (q.spec.kind !== "manual") valid.maths.q.add(q.id); });
  MATH_CARDS.forEach((c) => valid.maths.c.add(c.id));

  // Chemistry: every chapter's practice, challenge, predict, concept, equation, numerical and reaction items, plus cards.
  const chem = await Promise.all(CHEM_CHAPTERS.map((c) => c.load()));
  for (const ch of chem) {
    [ch.questions, ch.challenge, ch.predict].forEach((list) => list?.forEach((q) => valid.chemistry.q.add(q.id)));
    [ch.concept, ch.equations].forEach((list) => list?.forEach((q) => valid.chemistry.q.add(q.id)));
    ch.numerical?.forEach((q) => valid.chemistry.q.add(q.id));
    ch.reactions?.forEach((q) => valid.chemistry.q.add(q.id));
    ch.cards.forEach((c) => valid.chemistry.c.add(c.id));
  }

  // Biology: every chapter's practice and challenge MCQs, plus flashcards.
  const bio = await Promise.all(BIO_CHAPTERS.map((c) => c.load()));
  for (const ch of bio) {
    [ch.questions, ch.challenge].forEach((list) => list.forEach((q) => valid.biology.q.add(q.id)));
    ch.cards.forEach((c) => valid.biology.c.add(c.id));
  }

  // Physics: flashcards, multiple-choice concept questions, numericals, equation identification and advanced problems.
  for (const { slug } of PHYS_CHAPTERS) {
    const [cards, practice, equations, advanced] = await Promise.all([
      loadPhysContent(slug, "flashcards"), loadPhysContent(slug, "practice"), loadPhysContent(slug, "equations"), loadPhysContent(slug, "advanced"),
    ]);
    cards.cards.forEach((c) => valid.physics.c.add(c.id));
    practice.concept.forEach((q) => { if (q.kind === "mcq") valid.physics.q.add(q.id); });
    practice.numerical.forEach((q) => valid.physics.q.add(q.id));
    equations.questions.forEach((q) => valid.physics.q.add(q.id));
    advanced.problems.forEach((q) => valid.physics.q.add(q.id));
  }

  const totals = Object.fromEntries(STUDY_SUBJECTS.map((s) => [s, { q: valid[s].q.size, c: valid[s].c.size }])) as Registry["totals"];
  return { valid, totals };
}

let cached: Promise<Registry> | null = null;
/** Built once per server instance, then reused. */
export function getRegistry(): Promise<Registry> {
  if (!cached) cached = build().catch((e) => { cached = null; throw e; });
  return cached;
}
