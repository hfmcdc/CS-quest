import type { StudySubject } from "@/lib/access";
import type { TestFormat } from "./config";

/** A question in a bank file (server only: it carries the answer). */
export interface TestQuestion {
  id: string;            // unique inside its chapter, e.g. "phys-cur-014"
  q: string;             // the question; $math$ is supported
  options: string[];     // 2 to 6 choices
  answer: number;        // index into options
  why?: string;          // shown after submission
  show?: string;         // optional code / data block shown above the question
  mono?: boolean;        // render options in a monospace font (code answers)
  fixedOrder?: boolean;  // keep option order (e.g. "Both A and R are true...")
}
/** chapter id -> questions. Chapter ids come from lib/tests/chapters.ts. */
export type TestBank = Record<string, TestQuestion[]>;

/** What the browser receives while a test is running: no answers. */
export interface ClientQuestion { id: string; q: string; options: string[]; show?: string; mono?: boolean }

export interface AttemptView {
  id: string;
  subject: StudySubject;
  chapter: string;
  format: TestFormat;
  status: "in_progress" | "submitted" | "expired" | "terminated";
  startedAt: string;
  expiresAt: string;
  now: string;                      // the server clock when this was sent
  maxScore: number;
  marksCorrect: number;
  marksWrong: number;
  questions: ClientQuestion[];
  answers: Record<string, number>;
  integrity: "clean" | "suspicious";
  review: "none" | "pending" | "valid" | "invalidated";
  result: null | { score: number | null; correct: number; wrong: number; unattempted: number; submittedAt: string };
  key: null | Record<string, { a: number; n: number; w: string }>;
  duplicate?: boolean;
  violation?: { action: "terminated" | "restricted"; strike: number; restrictedUntil: string | null };
}

export interface CatalogChapter { id: string; title: string; count: number; available: boolean }
export interface CatalogSubject { id: StudySubject; label: string; locked: boolean; chapters: CatalogChapter[] }
export type { TestFormat };
