"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { PageHeader } from "@/components/ui";
import { SUBJECTS } from "@/lib/subjects";
import { fmtDuration } from "@/lib/format";
import type { StudySubject } from "@/lib/access";
import type { Stats } from "@/lib/stats";
import type { ProgressMap } from "@/lib/progressTypes";

/** Learn: every subject on one screen, with the student's completion in each. */
export default function LearnPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [progress, setProgress] = useState<ProgressMap | null>(null);

  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => j && setStats(j.stats)).catch(() => {});
    fetch("/api/progress", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => j?.subjects && setProgress(j.subjects)).catch(() => {});
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader title="Learn" icon={<Icon name="book" size={24} />}>Pick a subject and carry on where you left off.</PageHeader>
      <div className="stagger grid gap-4 sm:grid-cols-2">
        {SUBJECTS.map((s) => {
          const p = progress?.[s.id as StudySubject];
          const t = stats?.subjects[s.id as StudySubject]?.all;
          return (
            <Link key={s.href} href={s.href} prefetch={false} className={`card card-link fx-spot ${s.theme} gap-4 p-6`}>
              <span className="flex items-center gap-4">
                <span className="tile h-12 w-12"><Icon name={s.icon} size={24} /></span>
                <span className="text-xl font-semibold text-white">{s.title}</span>
              </span>
              <span className="text-sm leading-relaxed text-slate-400">{s.note}</span>
              {p ? (
                <span className="mt-auto block">
                  <span className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                    <span>{p.done} of {p.total} completed</span><span className="font-medium text-slate-300">{p.pct}%</span>
                  </span>
                  <span className="pbar block" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${p.pct}%` }} /></span>
                </span>
              ) : (
                t !== undefined && <span className="mt-auto text-xs text-slate-400">{fmtDuration(t)} studied</span>
              )}
              <span className="flex items-center gap-2 text-sm font-medium text-[rgb(var(--ac))]">{s.cta}<Icon name="forward" size={16} /></span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
