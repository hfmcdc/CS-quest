/** Shared constants and types for the access-control + activity-tracking system. */

export type AccessState = "anonymous" | "pending" | "active" | "blocked" | "admin";
export interface AccessInfo { state: AccessState; reason?: "admin" | "inactive" | "integrity" | null; until?: string | null }

export const STUDY_SUBJECTS = ["computer", "maths", "chemistry", "physics", "biology"] as const;
export type StudySubject = (typeof STUDY_SUBJECTS)[number];

export const SUBJECT_LABEL: Record<StudySubject, string> = {
  computer: "Computer Science", maths: "Mathematics", chemistry: "Chemistry", physics: "Physics", biology: "Biology",
};
export const SUBJECT_THEME: Record<StudySubject, string> = {
  computer: "theme-cs", maths: "theme-maths", chemistry: "theme-chem", physics: "theme-phys", biology: "theme-bio",
};

/** Tracking rules (the matching server-side limits live in supabase/schema.sql). */
export const IDLE_MS = 60_000;          // no interaction for 60 s -> the study timer pauses
export const FLUSH_MS = 30_000;         // study time is sent to the server every 30 s
export const MIN_DAY_SECONDS = 300;     // a day with >= 5 min of active study counts as a genuine day
export const INACTIVITY_DAYS = 15;

/** Which subject (if any) a URL belongs to. Home, stats and admin pages never count as study time. */
export function subjectFromPath(path: string): StudySubject | null {
  const first = path.split("/")[1] ?? "";
  return (STUDY_SUBJECTS as readonly string[]).includes(first) ? (first as StudySubject) : null;
}

export const ADMIN_HANDLE = "mr.mallu_gg";
export const ADMIN_INSTAGRAM = "https://instagram.com/mr.mallu_gg";
