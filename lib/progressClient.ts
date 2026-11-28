import type { StudySubject } from "@/lib/access";

/** Browser side of completion tracking. Call markDone when an item is completed; it is batched, de-duplicated and sent quietly. */
type Item = { s: StudySubject; k: "q" | "c"; i: string };

const sent = new Set<string>();            // already reported in this visit
const queue: Item[] = [];
const stages = new Map<string, Set<number>>(); // multi-step items (chemistry reactions): which steps are right so far
let timer: ReturnType<typeof setTimeout> | null = null;

function flush(useBeacon = false) {
  timer = null;
  if (!queue.length) return;
  const items = queue.splice(0, 60);
  const body = JSON.stringify({ items });
  if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    navigator.sendBeacon("/api/progress", new Blob([body], { type: "application/json" }));
  } else {
    fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true })
      .then((r) => { if (!r.ok && r.status >= 500) items.forEach((it) => sent.delete(`${it.s}:${it.k}:${it.i}`)); })
      .catch(() => items.forEach((it) => sent.delete(`${it.s}:${it.k}:${it.i}`))); // offline: it will be tried again next time the item is completed
  }
  if (queue.length) timer = setTimeout(() => flush(), 300);
}

export function markDone(subject: StudySubject, kind: "q" | "c", id: string | undefined) {
  if (typeof window === "undefined" || !id) return;
  const key = `${subject}:${kind}:${id}`;
  if (sent.has(key)) return;
  sent.add(key);
  queue.push({ s: subject, k: kind, i: id });
  if (!timer) timer = setTimeout(() => flush(), 1200);
}

/** For an item made of several steps: counts as done once every step has been answered correctly. */
export function markStage(subject: StudySubject, id: string, stage: number, totalStages: number) {
  const key = `${subject}:${id}`;
  const set = stages.get(key) ?? new Set<number>();
  set.add(stage);
  stages.set(key, set);
  if (set.size >= totalStages) markDone(subject, "q", id);
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => flush(true));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(true); });
}
