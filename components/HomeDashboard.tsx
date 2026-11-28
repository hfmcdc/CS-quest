"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import ThemeToggle from "@/components/ThemeToggle";
import { useCached } from "@/lib/userCache";
import { useAvatar } from "@/lib/avatar";
import DailyQuote from "@/components/DailyQuote";
import { SUBJECTS } from "@/lib/subjects";
import { MIN_DAY_SECONDS, type StudySubject } from "@/lib/access";
import { fmtDuration } from "@/lib/format";
import type { Stats } from "@/lib/stats";
import type { ProgressMap } from "@/lib/progressTypes";

interface Payload { name: string | null; email: string | null; stats: Stats }

const greeting = () => {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";
};

/** A progress bar plus percentage, or the study time when completion data is not available. */
function Meter({ pct, fallback }: { pct: number | null; fallback: string }) {
  if (pct === null) return <span className="text-xs text-slate-400">{fallback}</span>;
  return (
    <span className="flex items-center gap-3">
      <span className="pbar flex-1" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></span>
      <span className="w-10 shrink-0 text-right text-sm font-medium tabular-nums text-slate-300">{pct}%</span>
    </span>
  );
}

/** Home: a one-tap "continue" card, every subject with its progress, and today's numbers. Stats load after first paint, so the subjects are usable at once. */
export default function HomeDashboard() {
  const { data } = useCached<Payload>("stats", "/api/stats");
  const progress = useCached<{ subjects: ProgressMap }>("progress", "/api/progress").data?.subjects ?? null;
  const photo = useAvatar(useCached<{ avatar?: string | null }>("me", "/api/me").data?.avatar);

  const stats = data?.stats;
  const initial = (data?.name ?? data?.email ?? "S").trim().charAt(0).toUpperCase();
  const firstName = data?.name?.trim().split(/\s+/)[0] ?? null;
  const last = stats?.lastSubject ? SUBJECTS.find((s) => s.id === (stats.lastSubject as StudySubject)) : undefined;
  const pct = (id: string) => (progress ? progress[id as StudySubject]?.pct ?? 0 : null);
  const studied = (id: string) => (stats ? `${fmtDuration(stats.subjects[id as StudySubject]?.all ?? 0)} studied` : "");
  const goal = stats ? Math.min(100, Math.round((stats.todaySeconds / MIN_DAY_SECONDS) * 100)) : 0;

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      {/* Phone: greeting, the student's name, then today's quote */}
      <header className="mb-6 md:hidden">
        <h1>
          <span className="block text-lg font-medium text-slate-400">{firstName ? greeting().replace(".", ",") : greeting()}</span>
          {firstName && (
            <span className="mt-0.5 flex items-center gap-2">
              <span className="bg-gradient-to-r from-[rgb(var(--ac))] to-teal-400 bg-clip-text text-[2.5rem] font-extrabold leading-tight tracking-tight text-transparent">{firstName}</span>
              <Icon name="spark" size={22} className="text-amber-300" />
            </span>
          )}
        </h1>
        <span aria-hidden className="mt-2 block h-1 w-14 rounded-full bg-gradient-to-r from-[rgb(var(--ac))] to-teal-400" />
        <figure className="relative mt-5 overflow-hidden rounded-2xl border border-[rgb(var(--ac)/.28)] bg-[rgb(var(--ac)/.08)] px-5 py-4">
          <span aria-hidden className="pointer-events-none absolute -top-2 left-3 select-none font-serif text-7xl leading-none text-[rgb(var(--ac)/.35)]">&ldquo;</span>
          <blockquote className="relative pl-7 text-base font-medium italic leading-relaxed text-slate-100"><DailyQuote /></blockquote>
          <figcaption className="mt-2 pl-7 text-xs text-slate-400">Quote of the day</figcaption>
        </figure>
      </header>

      <header className="mb-7 hidden items-start justify-between gap-4 md:flex">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">{greeting()}</h1>
          <p className="mt-2 text-lg text-slate-400">A little progress every day adds up.</p>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          <Link href="/settings" prefetch={false} aria-label="Settings" className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[rgb(var(--ac))] text-sm font-semibold text-[color:var(--on-ac)]">{photo ? <img src={photo} alt="" referrerPolicy="no-referrer" className="h-full w-full rounded-full object-cover" /> : initial}</Link>
        </div>
      </header>

      {last ? (
        <Link href={last.href} prefetch={false} className={`card card-link fx-spot ${last.theme} mb-7 flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6`}>
          <span className="tile h-16 w-16 !rounded-full"><Icon name={last.icon} size={30} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-slate-400">Continue learning</span>
            <span className="mb-2 block text-2xl font-semibold text-white">{last.title}</span>
            {progress && <Meter pct={pct(last.id)} fallback="" />}
          </span>
          <span className="btn-primary w-full sm:w-auto"><Icon name="play" size={16} />Resume</span>
        </Link>
      ) : (
        <Link href="/learn" prefetch={false} className="card card-link fx-spot theme-phys mb-7 flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <span className="tile h-16 w-16 !rounded-full"><Icon name="book" size={30} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-slate-400">Get started</span>
            <span className="block text-2xl font-semibold text-white">Choose your first subject</span>
          </span>
          <span className="btn-primary w-full sm:w-auto">Browse subjects<Icon name="forward" size={16} /></span>
        </Link>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_17rem]">
        <section aria-labelledby="subjects-h">
          <h2 id="subjects-h" className="mb-3 text-xl font-semibold text-white">Your subjects</h2>
          <div className="stagger grid gap-3 sm:grid-cols-2">
            {SUBJECTS.map((s) => (
              <Link key={s.href} href={s.href} prefetch={false} className={`card card-link fx-spot ${s.theme} flex-row items-center gap-4 p-4`}>
                <span className="tile h-11 w-11 !rounded-xl !border-0"><Icon name={s.icon} size={22} /></span>
                <span className="min-w-0 flex-1">
                  <span className="mb-1.5 block font-semibold text-white">{s.title}</span>
                  <Meter pct={pct(s.id)} fallback={studied(s.id)} />
                </span>
                <Icon name="chevron" size={18} className="shrink-0 text-slate-500" />
              </Link>
            ))}
          </div>
        </section>

        <aside aria-label="Today" className="card self-start p-5">
          <p className="flex items-center gap-2 text-sm font-medium text-slate-300"><Icon name="target" size={18} className="text-slate-400" />Today</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">{stats ? fmtDuration(stats.todaySeconds) : "-"}</p>
          <p className="mt-1 text-sm text-slate-400">{stats?.todayQualifies ? "Daily goal reached" : `Daily goal: ${MIN_DAY_SECONDS / 60} min`}</p>
          <span className="pbar mt-3 block" role="progressbar" aria-label="Daily goal" aria-valuenow={goal} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${goal}%` }} /></span>
          <Link href="/stats" prefetch={false} className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-sm font-medium text-white">
            <span className="flex items-center gap-2"><Icon name="flame" size={18} className="text-orange-300" />{stats ? `${stats.currentStreak}-day streak` : "Streak"}</span>
            <Icon name="chevron" size={16} className="text-slate-500" />
          </Link>
        </aside>
      </div>

      <p className="card mt-7 hidden items-center justify-center gap-3 px-5 py-4 text-center text-slate-300 md:flex">
        <Icon name="trophy" size={22} className="shrink-0 text-amber-300" />
        <DailyQuote className="font-medium" />
      </p>
    </main>
  );
}
