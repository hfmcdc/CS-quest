import { STUDY_SUBJECTS, subjectFromPath, type StudySubject } from "@/lib/access";
import { PHYS_CHAPTERS } from "@/lib/physics/chapters";
import { CHEM_CHAPTERS } from "@/lib/chemistry/chapters";
import { BIO_CHAPTERS } from "@/lib/biology/chapters";

/** RESUME remembers the last study screen (subject, chapter, feature) in this browser. Nothing sensitive is stored. */
export const RESUME_KEY = "qm:resume";
export interface ResumePoint { path: string; at: number }

const cap = (s: string) => s.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
const NAMES: Record<StudySubject, string> = { computer: "Computer Science", maths: "Mathematics", chemistry: "Chemistry", physics: "Physics", biology: "Biology" };

/** Only subject screens count as "learning" (never /test, /stats, /admin). */
export const isResumable = (path: string) => subjectFromPath(path) !== null;

export function describeResume(path: string): { subject: StudySubject; title: string; sub: string } | null {
  const subject = subjectFromPath(path);
  if (!subject || !(STUDY_SUBJECTS as readonly string[]).includes(subject)) return null;
  const [, , slug, feature] = path.split("/");
  let chapter: string | undefined;
  if (slug) {
    if (subject === "physics") chapter = PHYS_CHAPTERS.find((c) => c.slug === slug)?.title;
    else if (subject === "chemistry") chapter = CHEM_CHAPTERS.find((c) => c.slug === slug)?.title;
    else if (subject === "biology") chapter = BIO_CHAPTERS.find((c) => c.slug === slug)?.title;
    if (subject === "physics" && slug === "formulas") chapter = "Formula sheet";
  }
  const sub = chapter ? (feature ? `${chapter} · ${cap(feature)}` : chapter) : "Pick up where you left off";
  return { subject, title: NAMES[subject], sub };
}

export function readResume(): ResumePoint | null {
  try {
    const v = JSON.parse(localStorage.getItem(RESUME_KEY) ?? "null");
    return v && typeof v.path === "string" && isResumable(v.path) ? v : null;
  } catch { return null; }
}
