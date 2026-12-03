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
      <div className="stagger grid gap-3 sm:grid-cols-2">
        {SUBJECTS.map((s) => {
          const p = progress?.[s.id as StudySubject];
          const t = stats?.subjects[s.id as StudySubject]?.all;
          const sub = p ? `${p.done} of ${p.total} completed · ${p.pct}%` : t !== undefined ? `${fmtDuration(t)} studied` : s.note;
          return (
            <Link key={s.href} href={s.href} prefetch={false} className={`card card-link fx-spot ${s.theme} min-h-[5.5rem] flex-row items-center gap-4 p-4 text-left`}>
              <span className="tile h-12 w-12 !rounded-xl !border-0"><Icon name={s.icon} size={24} /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-white">{s.title}</span>
                <span className="block text-sm text-slate-400">{sub}</span>
              </span>
              <Icon name="chevron" size={18} className="shrink-0 text-slate-500" />
            </Link>
          );
        })}
      </div>
    </main>
  );
}
