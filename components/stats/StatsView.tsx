import Icon from "@/components/Icon";
import { SUBJECT_LABEL, SUBJECT_THEME, STUDY_SUBJECTS, MIN_DAY_SECONDS } from "@/lib/access";
import { fmtDuration } from "@/lib/format";
import type { DayPoint, Stats } from "@/lib/stats";

const WEEKDAY = new Intl.DateTimeFormat("en-IN", { weekday: "short", timeZone: "UTC" });
const dayLabel = (day: string) => WEEKDAY.format(new Date(`${day}T00:00:00Z`));

function StatCard({ label, value, note, flame }: { label: string; value: string; note?: string; flame?: boolean }) {
  return (
    <div className="card p-4 sm:p-5">
      <p className="flex items-center gap-1.5 text-sm text-slate-400">{flame && <Icon name="flame" size={15} className="text-orange-300" />}{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-white">{value}</p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

function Bars({ points, labels, tall }: { points: DayPoint[]; labels?: boolean; tall?: boolean }) {
  const max = Math.max(...points.map((p) => p.seconds), MIN_DAY_SECONDS);
  return (
    <div className={`flex items-end ${labels ? "gap-2" : "gap-[3px]"} ${tall ? "h-36" : "h-20"}`} role="img"
      aria-label={`Study time per day: ${points.map((p) => `${p.day} ${fmtDuration(p.seconds)}`).join(", ")}`}>
      {points.map((p) => (
        <div key={p.day} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5" title={`${p.day}: ${fmtDuration(p.seconds)}`}>
          <div className={`w-full rounded-md ${p.qualifies ? "bg-[rgb(var(--ac))]" : p.seconds > 0 ? "bg-[rgb(var(--ac)/.35)]" : "bg-white/[0.07]"}`}
            style={{ height: `${Math.max(4, (p.seconds / max) * 100)}%` }} />
          {labels && <span className="text-[11px] text-slate-500">{dayLabel(p.day)}</span>}
        </div>
      ))}
    </div>
  );
}

/** Learning statistics. Used on the student's own page and in the admin's per-user view. */
export default function StatsView({ stats, self = false }: { stats: Stats; self?: boolean }) {
  const maxSubject = Math.max(...STUDY_SUBJECTS.map((s) => stats.subjects[s].all), 1);
  const needToday = Math.max(0, MIN_DAY_SECONDS - stats.todaySeconds);
  return (
    <div className="space-y-4">
      <div className="stagger grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard flame label="Current streak" value={`${stats.currentStreak} ${stats.currentStreak === 1 ? "day" : "days"}`}
          note={stats.todayQualifies ? "Today counts" : self && stats.currentStreak > 0 ? `Study ${fmtDuration(needToday)} more today to keep it` : undefined} />
        <StatCard label="Longest streak" value={`${stats.longestStreak} ${stats.longestStreak === 1 ? "day" : "days"}`} />
        <StatCard label="Today" value={fmtDuration(stats.todaySeconds)} note={stats.todayQualifies ? "Streak day done" : `Counts as a streak day at ${fmtDuration(MIN_DAY_SECONDS)}`} />
        <StatCard label="Total study time" value={fmtDuration(stats.totalSeconds)} note={`${stats.genuineDays} streak ${stats.genuineDays === 1 ? "day" : "days"} overall`} />
      </div>

      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-white">This week</h2>
          <p className="text-sm text-slate-400">{fmtDuration(stats.weekSeconds)} across {stats.weekActiveDays} streak {stats.weekActiveDays === 1 ? "day" : "days"}</p>
        </div>
        <Bars points={stats.last7} labels tall />
      </section>

      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-white">Last 30 days</h2>
          <p className="text-sm text-slate-400">{fmtDuration(stats.monthSeconds)} across {stats.monthActiveDays} streak {stats.monthActiveDays === 1 ? "day" : "days"}</p>
        </div>
        <Bars points={stats.last30} />
      </section>

      <section className="card p-5">
        <h2 className="mb-4 text-lg font-semibold text-white">By subject</h2>
        <ul className="space-y-4">
          {STUDY_SUBJECTS.map((s) => (
            <li key={s} className={SUBJECT_THEME[s]}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <span className="text-slate-200">{SUBJECT_LABEL[s]}</span>
                <span className="text-slate-400">{fmtDuration(stats.subjects[s].all)} total · {fmtDuration(stats.subjects[s].month)} last 30 days</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
                <div className="h-full rounded-full bg-[rgb(var(--ac))]" style={{ width: `${(stats.subjects[s].all / maxSubject) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
