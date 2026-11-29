"use client";

import { useCallback, useEffect, useState } from "react";

interface Row {
  id: string; subject: string; chapter: string; topic: string; difficulty: number;
  body: { question: string; options: string[]; answer: number; explanation: string };
  report_count: number; admin_decision: string | null; is_hidden: boolean;
}

/** Admin page: /admin/ai-review. Check each reported or hidden AI question and press Keep or Remove. */
export default function AIReview2() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetch("/api/admin/ai-review", { cache: "no-store" })
      .then(async (r) => { if (!r.ok) throw new Error(); setRows((await r.json()).items); })
      .catch(() => setError("Could not load. Are you signed in as admin?"));
  }, []);
  useEffect(load, [load]);

  const decide = async (id: string, decision: "keep" | "remove") => {
    setError("");
    try {
      const r = await fetch("/api/admin/ai-decide", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ item_id: id, decision }) });
      const text = await r.text();
      if (r.ok) load(); else setError(`HTTP ${r.status}: ${text.slice(0, 600)}`);
    } catch (e) {
      setError(`Request failed: ${String(e).slice(0, 300)}`);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-1 text-2xl font-semibold text-white">AI question review (shows errors)</h1>
      <p className="mb-6 text-sm text-slate-500">Reported or hidden questions. Keep = show again and never auto-hide. Remove = hide for good. Check the answer yourself: AI can be wrong.</p>
      {error && <p className="mb-4 rounded-xl border border-rose-400/30 bg-rose-400/10 p-3 text-sm text-rose-200" role="alert">{error}</p>}
      {!rows && !error && <p className="text-slate-400">Loading…</p>}
      {rows?.length === 0 && <p className="text-slate-400">Nothing to review.</p>}
      <div className="space-y-4">
        {rows?.map((r) => (
          <section key={r.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="mb-2 text-xs text-slate-500">
              {r.subject} · {r.chapter} · {r.topic} · level {r.difficulty} · reports: {r.report_count} · {r.is_hidden ? "HIDDEN" : "visible"}{r.admin_decision ? ` · decided: ${r.admin_decision}` : ""}
            </p>
            <p className="mb-3 text-white">{r.body.question}</p>
            <ol className="mb-3 space-y-1 text-sm">
              {r.body.options.map((o, i) => (
                <li key={i} className={i === r.body.answer ? "text-emerald-300" : "text-slate-300"}>{i + 1}. {o}{i === r.body.answer ? "  ✓ marked correct" : ""}</li>
              ))}
            </ol>
            <p className="mb-4 text-sm text-slate-400">{r.body.explanation}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => decide(r.id, "keep")} className="min-h-[2.75rem] flex-1 rounded-xl border border-emerald-400/40 text-sm font-medium text-emerald-200 hover:bg-emerald-400/10">Keep</button>
              <button type="button" onClick={() => decide(r.id, "remove")} className="min-h-[2.75rem] flex-1 rounded-xl border border-rose-400/40 text-sm font-medium text-rose-200 hover:bg-rose-400/10">Remove</button>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
