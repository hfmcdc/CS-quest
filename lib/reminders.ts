import { MIN_DAY_SECONDS } from "@/lib/access";

/** Shared by the scheduler (server) and the in-app fallback. Messages stay short, warm and never guilt-trip. */
export type ReminderKind = "morning" | "evening";
export type ReminderVariant = "morning" | "started" | "not_visited";
export interface ReminderMessage { title: string; body: string }

const GOAL_MIN = MIN_DAY_SECONDS / 60;

const MOTIVATION = [
  "Small steps every day add up.",
  "Today's practice is tomorrow's confidence.",
  "Consistency beats cramming.",
  "One focused session is a great start.",
  "You're building something real, one question at a time.",
  "Progress, not perfection.",
  "Show up today. Future you will notice.",
  "Steady wins the board exams.",
  "A few good minutes still count.",
  "Start small. Momentum will do the rest.",
];

const NUDGE_NOT_VISITED = [
  `A quick ${GOAL_MIN}-minute session keeps your streak going.`,
  `Got ${GOAL_MIN} minutes? Quest MC is ready when you are.`,
  `Even ${GOAL_MIN} minutes of practice today counts.`,
];
const NUDGE_STARTED = [
  `You've started. A few more minutes will complete today's goal.`,
  `Nice start today. Just a little more to hit your goal.`,
  `Almost there, a short session finishes today's goal.`,
];

function pick<T>(list: T[], seed: string): T {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

export function countdownText(daysLeft: number | null | undefined): string | null {
  if (daysLeft == null || daysLeft < 0) return null;
  if (daysLeft === 0) return "Exam day is today. You've got this.";
  return `${daysLeft} ${daysLeft === 1 ? "day" : "days"} to CBSE Class 12 Boards 2027.`;
}

/** Builds the notification text. `daysLeft` is null when the admin has not set an exam date, and then the countdown is simply left out. */
export function buildReminder(kind: ReminderKind, variant: ReminderVariant, daysLeft: number | null, localDay: string): ReminderMessage {
  if (kind === "morning") {
    const count = countdownText(daysLeft);
    const line = pick(MOTIVATION, `${localDay}:m`);
    return { title: "Good morning from Quest MC", body: count ? `${count} ${line}` : line };
  }
  return variant === "started"
    ? { title: "Almost at today's goal", body: pick(NUDGE_STARTED, `${localDay}:e`) }
    : { title: "A gentle study nudge", body: pick(NUDGE_NOT_VISITED, `${localDay}:e`) };
}

export const IANA_TZ_RE = /^[A-Za-z0-9_+\-/]{1,64}$/;
export const B64URL_RE = /^[A-Za-z0-9_\-+/=]+$/;
