"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui";
import Icon from "@/components/Icon";
import StatsView from "@/components/stats/StatsView";
import { createClient } from "@/lib/supabase/client";
import { MIN_DAY_SECONDS } from "@/lib/access";
import { timeAgo } from "@/lib/format";
import type { Stats } from "@/lib/stats";

interface Payload { name: string | null; email: string | null; lastActiveAt: string | null; stats: Stats }

export default function StatsPage() {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError("Could not load your stats. Refresh to try again."));
  }, []);

  const signOut = async () => { await createClient().auth.signOut(); window.location.assign("/premium"); };

  return (
    <main className="page-enter mx-auto max-w-5xl px-5 py-10 sm:py-14">
      <PageHeader title="Your progress" icon={<Icon name="flame" size={24} />}>
        {data ? `${data.name ?? data.email ?? "Student"} · Last active ${timeAgo(data.lastActiveAt)}` : "Your streaks and study time."}
      </PageHeader>
      {error && <p role="alert" className="card p-5 text-rose-300">{error}</p>}
      {!data && !error && <p className="text-slate-400">Loading your stats…</p>}
      {data && <StatsView stats={data.stats} self />}
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-slate-500">
        Study time counts only while you are actively working inside a subject. It pauses after 60 seconds without a tap, click or scroll,
        and when the tab is in the background. A day needs at least {MIN_DAY_SECONDS / 60} minutes to count towards your streak.
      </p>
      <button type="button" onClick={signOut} className="btn-ghost mt-6">Sign out</button>
    </main>
  );
}
