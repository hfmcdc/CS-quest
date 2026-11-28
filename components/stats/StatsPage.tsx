"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui";
import Icon from "@/components/Icon";
import StatsView from "@/components/stats/StatsView";
import { createClient } from "@/lib/supabase/client";
import { MIN_DAY_SECONDS, STUDY_SUBJECTS, SUBJECT_LABEL, SUBJECT_THEME } from "@/lib/access";
import type { ProgressMap } from "@/lib/progressTypes";
import { timeAgo } from "@/lib/format";
import type { Stats } from "@/lib/stats";

interface Payload { name: string | null; email: string | null; lastActiveAt: string | null; stats: Stats }

export default function StatsPage() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<ProgressMap | null>(null);

  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError("Could not load your stats. Refresh to try again."));
    fetch("/api/progress", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => j?.subjects && setProgress(j.subjects)).catch(() => {});
  }, []);

  const signOut = async () => { await createClient().auth.signOut(); window.location.assign("/premium"); };

  return (
    <main className="page-enter mx-auto max-w-5xl px-5 py-10 sm:py-14">
      <PageHeader title="Progress" icon={<Icon name="flame" size={24} />}>
        {data ? `${data.name ?? data.email ?? "Student"} · Last active ${timeAgo(data.lastActiveAt)}` : "Your streaks and study time."}
      </PageHeader>
      {error && <p role="alert" className="card p-5 text-rose-300">{error}</p>}
      {!data && !error && <p className="text-slate-400">Loading your stats…</p>}
      {progress && (
        <section className="card mb-4 p-5" aria-labelledby="completion-h">
          <h2 id="completion-h" className="text-lg font-semibold text-white">Completion</h2>
          <p className="mb-4 mt-1 text-sm text-slate-400">Questions answered correctly and flashcards flipped, out of everything in each subject.</p>
          <ul className="space-y-4">
            {STUDY_SUBJECTS.map((id) => (
              <li key={id} className={SUBJECT_THEME[id]}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-slate-200">{SUBJECT_LABEL[id]}</span>
                  <span className="text-slate-400">{progress[id].done} of {progress[id].total} · <span className="font-medium text-slate-200">{progress[id].pct}%</span></span>
                </div>
                <div className="pbar" role="progressbar" aria-label={`${SUBJECT_LABEL[id]} completion`} aria-valuenow={progress[id].pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${progress[id].pct}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {data && <StatsView stats={data.stats} self />}
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-slate-500">
        Study time counts only while you are actively working inside a subject. It pauses after 60 seconds without a tap, click or scroll,
        and when the tab is in the background. A day needs at least {MIN_DAY_SECONDS / 60} minutes to count towards your streak.
      </p>
      <button type="button" onClick={signOut} className="btn-ghost mt-6">Sign out</button>
    </main>
  );
}
