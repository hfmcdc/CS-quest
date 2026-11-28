import type { StudySubject } from "@/lib/access";

/** Completion of one subject: questions answered correctly plus flashcards flipped, out of everything in its fixed bank. */
export interface SubjectProgress { done: number; total: number; pct: number }
export type ProgressMap = Record<StudySubject, SubjectProgress>;
