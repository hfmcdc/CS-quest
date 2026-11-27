import { MIN_DAY_SECONDS, STUDY_SUBJECTS, type StudySubject } from "./access";

export interface DailyRow { day: string; subject: string; seconds: number }
export interface DayPoint { day: string; seconds: number; qualifies: boolean }
export interface Stats {
  today: string;
  totalSeconds: number;
  todaySeconds: number;
  todayQualifies: boolean;
  currentStreak: number;
  longestStreak: number;
  genuineDays: number;
  last7: DayPoint[];
  last30: DayPoint[];
  weekSeconds: number;
  monthSeconds: number;
  weekActiveDays: number;
  monthActiveDays: number;
  subjects: Record<StudySubject, { all: number; month: number }>;
  /** Subject studied most on the most recent study day, or null if there is no history yet. */
  lastSubject: StudySubject | null;
}

/** Today's calendar date in India (YYYY-MM-DD). All days in the system are IST days. */
export function istToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

const DAY_MS = 86_400_000;
const toMs = (day: string) => Date.parse(`${day}T00:00:00Z`);
export function addDays(day: string, n: number): string {
  return new Date(toMs(day) + n * DAY_MS).toISOString().slice(0, 10);
}

export function computeStats(rows: DailyRow[], today: string = istToday()): Stats {
  const perDay = new Map<string, number>();
  const subjects = Object.fromEntries(STUDY_SUBJECTS.map((s) => [s, { all: 0, month: 0 }])) as Stats["subjects"];
  const monthStart = addDays(today, -29);
  let totalSeconds = 0;
  let lastSubject: StudySubject | null = null, lastDay = "", lastSecs = 0;

  for (const r of rows) {
    perDay.set(r.day, (perDay.get(r.day) ?? 0) + r.seconds);
    totalSeconds += r.seconds;
    const bucket = subjects[r.subject as StudySubject];
    if (bucket && r.seconds > 0 && (r.day > lastDay || (r.day === lastDay && r.seconds > lastSecs))) { lastDay = r.day; lastSecs = r.seconds; lastSubject = r.subject as StudySubject; }
    if (bucket) { bucket.all += r.seconds; if (r.day >= monthStart && r.day <= today) bucket.month += r.seconds; }
  }

  const qualifies = (day: string) => (perDay.get(day) ?? 0) >= MIN_DAY_SECONDS;
  const genuine = [...perDay.keys()].filter(qualifies).sort();

  // Current streak: consecutive genuine days ending today (or yesterday, so it doesn't read 0 before today's session).
  let cursor = qualifies(today) ? today : addDays(today, -1);
  let currentStreak = 0;
  while (qualifies(cursor)) { currentStreak++; cursor = addDays(cursor, -1); }

  let longestStreak = 0, run = 0, prev = "";
  for (const d of genuine) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    longestStreak = Math.max(longestStreak, run);
    prev = d;
  }

  const series = (n: number): DayPoint[] =>
    Array.from({ length: n }, (_, i) => {
      const day = addDays(today, i - (n - 1));
      return { day, seconds: perDay.get(day) ?? 0, qualifies: qualifies(day) };
    });
  const last7 = series(7), last30 = series(30);
  const sum = (p: DayPoint[]) => p.reduce((a, d) => a + d.seconds, 0);

  return {
    today, totalSeconds, todaySeconds: perDay.get(today) ?? 0, todayQualifies: qualifies(today),
    currentStreak, longestStreak, genuineDays: genuine.length,
    last7, last30, weekSeconds: sum(last7), monthSeconds: sum(last30),
    weekActiveDays: last7.filter((d) => d.qualifies).length, monthActiveDays: last30.filter((d) => d.qualifies).length,
    subjects, lastSubject,
  };
}
