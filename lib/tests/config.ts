import { SUBJECT_LABEL, type StudySubject } from "@/lib/access";

/** Every number here is enforced again on the server (see supabase/update-tests.sql); the client only displays them. */
export const TEST_MINUTES = 35;
export const TEST_QUESTIONS = 40;
export const SWITCH_GRACE_SECONDS = 3;
export const RESTRICTION_HOURS = 24;

/** There is one test format: 40 multiple-choice questions. */
export type TestFormat = "mcq";
export const TEST_FORMATS: TestFormat[] = ["mcq"];

export const FORMAT_INFO: Record<TestFormat, { label: string; tagline: string; correct: number; wrong: number }> = {
  mcq: { label: "MCQ test", tagline: "40 questions · 1 mark each, no negative marking", correct: 1, wrong: 0 },
};
export const maxScore = (f: TestFormat) => TEST_QUESTIONS * FORMAT_INFO[f].correct;
export const isFormat = (s: unknown): s is TestFormat => s === "mcq";

/** Order shown in the Test flow. */
export const TEST_SUBJECTS: StudySubject[] = ["physics", "chemistry", "maths", "computer", "biology"];
export const TEST_SUBJECT_LABEL: Record<StudySubject, string> = { ...SUBJECT_LABEL, maths: "Mathematics" };
export const isTestSubject = (s: unknown): s is StudySubject => typeof s === "string" && (TEST_SUBJECTS as string[]).includes(s);
