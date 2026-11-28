import { STUDY_SUBJECTS, type StudySubject } from "@/lib/access";
import type { ProgressMap } from "@/lib/progressTypes";
import type { Registry } from "@/lib/progress/registry";

export interface ProgressRow { subject: string; kind: string; item_id: string }

/** Completion per subject = the student's completed items that exist in the real bank, out of everything in the bank. */
export function computeProgress(reg: Pick<Registry, "valid" | "totals">, rows: ProgressRow[]): ProgressMap {
  const done = Object.fromEntries(STUDY_SUBJECTS.map((s) => [s, 0])) as Record<StudySubject, number>;
  for (const r of rows) {
    const s = r.subject as StudySubject;
    if (!(s in reg.valid) || (r.kind !== "q" && r.kind !== "c")) continue;
    if (reg.valid[s][r.kind].has(r.item_id)) done[s]++; // ids that no longer exist are ignored, so the percentage never exceeds 100
  }
  return Object.fromEntries(STUDY_SUBJECTS.map((s) => {
    const total = reg.totals[s].q + reg.totals[s].c;
    return [s, { done: done[s], total, pct: total ? Math.min(100, Math.round((done[s] / total) * 100)) : 0 }];
  })) as ProgressMap;
}
