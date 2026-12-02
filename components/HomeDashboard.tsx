"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";
import { useCached } from "@/lib/userCache";
import DailyQuote from "@/components/DailyQuote";
import CountUp from "@/components/CountUp";
import LaptopClock from "@/components/LaptopClock";
import { SUBJECTS } from "@/lib/subjects";
import { MIN_DAY_SECONDS, type StudySubject } from "@/lib/access";
import { fmtDuration } from "@/lib/format";
import { describeResume, readResume } from "@/lib/resume";
import type { Stats } from "@/lib/stats";

interface Payload { name: string | null; email: string | null; stats: Stats }

const greeting = () => {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 12 ? "Good morning." : h < 18 ? "Good afternoon." : "Good evening.";
};

function Section({ href, icon, label, title, note, cta, theme, delay }: { href: string; icon: IconName; label: string; title: string; note: string; cta: string; theme: string; delay: string }) {
  return (
    <Link href={href} prefetch={false} className={`card card-link fx-spot ${theme} a-rise-in group min-h-[15rem] justify-between gap-8 p-6 sm:p-7 lg:min-h-[19rem]`} style={{ animationDelay: delay }}>
      <span className="flex items-start justify-between">
        <span className="tile h-14 w-14 !rounded-2xl"><Icon name={icon} size={28} /></span>
        <span className="text-xs font-semibold uppercase tracking-[.2em] text-slate-400">{label}</span>
      </span>
      <span className="block">
        <span className="block text-3xl font-semibold tracking-tight text-white sm:text-[2rem]">{title}</span>
        <span className="mt-2 block max-w-[22rem] leading-relaxed text-slate-400">{note}</span>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[rgb(var(--ac))]">{cta}<Icon name="forward" size={16} className="transition-transform group-hover:translate-x-1" /></span>
      </span>
    </Link>
  );
}

/** Home: three primary sections (Learn, Test, Resume) and a slim daily-goal strip. Stats load after first paint, so nothing blocks. */
export default function HomeDashboard() {
  const { data } = useCached<Payload>("stats", "/api/stats");
  const stats = data?.stats;
  const firstName = data?.name?.trim().split(/\s+/)[0] ?? null;
  const goal = stats ? Math.min(100, Math.round((stats.todaySeconds / MIN_DAY_SECONDS) * 100)) : 0;

  // RESUME: the last study screen kept in this browser; falls back to the most recently studied subject.
  const [point, setPoint] = useState<{ path: string } | null>(null);
  useEffect(() => { setPoint(readResume()); }, []);
  const fromPoint = point ? describeResume(point.path) : null;
  const lastSubject = stats?.lastSubject ? SUBJECTS.find((s) => s.id === (stats.lastSubject as StudySubject)) : undefined;
  const resume = fromPoint && point
    ? { href: point.path, title: fromPoint.title, sub: fromPoint.sub, theme: SUBJECTS.find((s) => s.id === fromPoint.subject)?.theme ?? "theme-phys" }
    : lastSubject ? { href: lastSubject.href, title: lastSubject.title, sub: "Pick up where you left off", theme: lastSubject.theme } : null;

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <header className="stagger relative mb-8 md:mb-12">
        <LaptopClock studiedSeconds={stats?.todaySeconds ?? null} />
        <h1>
          <span className="block text-lg font-medium text-slate-400">{firstName ? greeting().replace(".", ",") : greeting()}</span>
          {firstName && (
            <span className="mt-0.5 flex items-center gap-2">
              <span className="bg-gradient-to-r name-shine from-[rgb(var(--ac))] to-teal-400 bg-clip-text text-[2.5rem] font-extrabold md:text-5xl leading-tight tracking-tight text-transparent">{firstName}</span>
              <Icon name="spark" size={22} className="a-twinkle text-amber-300" />
            </span>
          )}
        </h1>
        <span aria-hidden className="mt-2 block h-1 w-14 rounded-full bg-gradient-to-r from-[rgb(var(--ac))] to-teal-400" />
        <figure className="relative mt-5 overflow-hidden md:max-w-xl rounded-2xl border border-[rgb(var(--ac)/.28)] bg-[rgb(var(--ac)/.08)] px-5 py-4">
          <span aria-hidden className="pointer-events-none absolute -top-2 left-3 select-none font-serif text-7xl leading-none text-[rgb(var(--ac)/.35)]">&ldquo;</span>
          <blockquote className="relative pl-7 text-base font-medium italic leading-relaxed text-slate-100"><DailyQuote /></blockquote>
          <figcaption className="mt-2 pl-7 text-xs text-slate-400">Quote of the day</figcaption>
        </figure>
      </header>

      <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
        <Section href="/learn" icon="book" label="Learn" title="Learn" note="Subjects, chapters, study notes and flashcards." cta="Open subjects" theme="theme-phys" delay=".05s" />
        <Section href="/test" icon="target" label="Test" title="Take a test" note="A timed, chapter-based assessment. 40 questions in 35 minutes." cta="Start a test" theme="theme-cs" delay=".12s" />
        {resume ? (
          <Section href={resume.href} icon="play" label="Resume" title={resume.title} note={resume.sub} cta="Continue" theme={resume.theme} delay=".19s" />
        ) : (
          <Section href="/learn" icon="play" label="Resume" title="Nothing yet" note="Start learning and your last session will wait for you here." cta="Choose a subject" theme="theme-maths" delay=".19s" />
        )}
      </div>

      <Link href="/stats" prefetch={false} className="card a-rise-in mt-6 flex items-center gap-4 p-4 [animation-delay:.3s] sm:px-6" aria-label="Today's progress and streak">
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium text-slate-300">Today · {stats ? fmtDuration(stats.todaySeconds) : "-"}</span>
            <span className="text-slate-400">{stats?.todayQualifies ? "Daily goal reached" : `Goal ${MIN_DAY_SECONDS / 60} min`}</span>
          </span>
          <span className="pbar mt-2 block" role="progressbar" aria-label="Daily goal" aria-valuenow={goal} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${goal}%` }} /></span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-sm font-medium text-white"><Icon name="flame" size={18} className="a-flame text-orange-300" />{stats ? <span><CountUp value={stats.currentStreak} />-day</span> : "Streak"}</span>
      </Link>
    </main>
  );
}
