"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { SUBJECTS } from "@/lib/subjects";
import { MIN_DAY_SECONDS, type StudySubject } from "@/lib/access";
import { fmtDuration } from "@/lib/format";
import type { Stats } from "@/lib/stats";

interface Payload { name: string | null; stats: Stats }

const greeting = () => {
  const h = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-white">{value}</p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

/** Home: today's numbers, a one-tap "continue" card, then every subject. Stats load after first paint, so the subjects are usable at once. */
export default function HomeDashboard() {
  const [data, setData] = useState<Payload | null>(null);
  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => j && setData(j)).catch(() => {});
  }, []);

  const stats = data?.stats;
  const first = data?.name?.split(" ")[0];
  const last = stats?.lastSubject ? SUBJECTS.find((s) => s.id === (stats.lastSubject as StudySubject)) : undefined;
  const need = stats ? Math.max(0, MIN_DAY_SECONDS - stats.todaySeconds) : 0;

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">{greeting()}{first ? `, ${first}` : ""}</h1>
        <p className="mt-3 text-lg text-slate-400">
          {!stats ? "Pick a subject and start practising." : stats.todayQualifies ? "Today's streak is safe. Keep going if you like." : need < MIN_DAY_SECONDS ? `${fmtDuration(need)} more today keeps your streak going.` : "Study for 5 minutes today to keep your streak going."}
        </p>
      </header>

      <div className="stagger mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Current streak" value={stats ? `${stats.currentStreak} ${stats.currentStreak === 1 ? "day" : "days"}` : "-"} note={stats ? `Best: ${stats.longestStreak}` : undefined} />
        <Stat label="Today" value={stats ? fmtDuration(stats.todaySeconds) : "-"} />
        <Stat label="This week" value={stats ? fmtDuration(stats.weekSeconds) : "-"} note={stats ? `${stats.weekActiveDays} of 7 days` : undefined} />
        <Link href="/stats" prefetch={false} className="card card-link fx-spot justify-center p-4 sm:p-5">
          <span className="flex items-center gap-2 text-sm text-slate-400"><Icon name="flame" size={16} className="text-orange-300" />Full progress</span>
          <span className="mt-2 flex items-center gap-2 text-lg font-semibold text-white">See charts<Icon name="forward" size={16} /></span>
        </Link>
      </div>

      {last && (
        <Link href={last.href} prefetch={false} className={`card card-link fx-spot ${last.theme} mb-6 flex-row items-center gap-4 p-5`}>
          <span className="tile h-12 w-12"><Icon name={last.icon} size={24} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm text-slate-400">Continue studying</span>
            <span className="block text-xl font-semibold text-white">{last.title}</span>
          </span>
          <span className="btn-primary hidden sm:inline-flex">Continue<Icon name="forward" size={16} /></span>
          <Icon name="forward" size={20} className="text-[rgb(var(--ac))] sm:hidden" />
        </Link>
      )}

      <h2 className="mb-4 text-lg font-semibold text-white">Subjects</h2>
      <div className="stagger grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUBJECTS.map((s) => (
          <Link key={s.href} href={s.href} prefetch={false} className={`card card-link fx-spot ${s.theme} min-h-52 gap-4 p-6`}>
            <span className="tile h-12 w-12"><Icon name={s.icon} size={24} /></span>
            <span className="text-xl font-semibold text-white">{s.title}</span>
            <span className="text-sm leading-relaxed text-slate-400">{s.note}</span>
            <span className="mt-auto flex items-center gap-2 pt-3 text-sm font-medium text-[rgb(var(--ac))]">{s.cta}<Icon name="forward" size={16} /></span>
          </Link>
        ))}
      </div>
    </main>
  );
}
