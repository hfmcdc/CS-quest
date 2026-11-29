"use client";

import { useCallback, useEffect, useState } from "react";

interface Item { id: string; topic: string; difficulty: number; question: string; options: string[] }
interface Result { correct: boolean; answer: number; explanation: string }
type Screen = { kind: "loading" } | { kind: "ready"; item: Item; level: number } | { kind: "none"; reason: string } | { kind: "error" };

const LEVEL = ["", "Easy", "Medium", "Hard"];
const REASONS = ["Out of syllabus", "Wrong question"] as const;
const NONE_TEXT: Record<string, string> = {
  user_limit: "You have used today's AI question limit. Come back tomorrow.",
  app_limit: "AI questions are resting for today. Please try again tomorrow.",
  busy: "New questions are being prepared. Try again in a minute.",
};

/** AI-made MCQs. Not counted in Home or Progress percentages. The answer is checked on the server. */
export default function AIPractice({ subject, chapter }: { subject: string; chapter: string }) {
  const [screen, setScreen] = useState<Screen>({ kind: "loading" });
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [reportMsg, setReportMsg] = useState("");

  const next = useCallback(() => {
    setScreen({ kind: "loading" }); setPicked(null); setResult(null); setReportMsg("");
    fetch(`/api/ai/mcq/next?subject=${subject}&chapter=${chapter}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const j = await r.json();
        setScreen(j.status === "ready" ? { kind: "ready", item: j.item, level: j.level } : { kind: "none", reason: j.reason ?? "no_questions" });
      })
      .catch(() => setScreen({ kind: "error" }));
  }, [subject, chapter]);
  useEffect(next, [next]);

  const choose = async (item: Item, i: number) => {
    if (busy || result) return;
    setBusy(true); setPicked(i);
    try {
      const r = await fetch("/api/ai/mcq/answer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ item_id: item.id, choice: i }) });
      if (!r.ok) throw new Error();
      setResult(await r.json());
    } catch { setPicked(null); setScreen({ kind: "error" }); }
    setBusy(false);
  };

  const report = async (item: Item, reason: string) => {
    const r = await fetch("/api/ai/mcq/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ item_id: item.id, reason }) });
    setReportMsg(r.ok ? "Thanks. Your report was sent." : "Could not send the report.");
  };

  if (screen.kind === "loading") return <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-slate-400" role="status">Getting a question… a new one can take up to 30 seconds.</p>;
  if (screen.kind === "error") return (
    <div className="rounded-2xl border border-rose-400/30 bg-rose-400/10 p-5 text-sm text-rose-200" role="alert">
      Something went wrong. <button type="button" onClick={next} className="underline">Try again</button>
    </div>
  );
  if (screen.kind === "none") return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-slate-300">
      {NONE_TEXT[screen.reason] ?? "No AI questions are available for this chapter right now."}
    </div>
  );

  const { item, level } = screen;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs">
        <span className="rounded-full border border-[rgb(var(--ac)/.5)] px-2 py-0.5 font-semibold text-[rgb(var(--ac))]">AI</span>
        <span className="text-slate-500">{item.topic} · Your level: {LEVEL[level]} · Not counted in your progress</span>
      </div>
      <p className="text-lg text-white">{item.question}</p>
      <div className="space-y-2">
        {item.options.map((o, i) => {
          const done = !!result;
          const right = done && i === result!.answer;
          const wrong = done && picked === i && !result!.correct;
          return (
            <button key={i} type="button" disabled={done || busy} onClick={() => choose(item, i)}
              className={`min-h-[3rem] w-full rounded-xl border px-4 py-2 text-left text-sm ${right ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-100" : wrong ? "border-rose-400/60 bg-rose-400/10 text-rose-100" : "border-white/10 bg-white/[0.03] text-slate-200 hover:bg-white/5"}`}>
              {o}
            </button>
          );
        })}
      </div>
      {result && (
        <div className="space-y-3">
          <p className={`text-sm font-medium ${result.correct ? "text-emerald-300" : "text-rose-300"}`}>{result.correct ? "Correct!" : "Not quite."}</p>
          <p className="text-sm text-slate-300">{result.explanation}</p>
          <button type="button" onClick={next} className="min-h-[2.75rem] w-full rounded-xl bg-[rgb(var(--ac)/.14)] text-sm font-medium text-[rgb(var(--ac))] shadow-[inset_0_0_0_1px_rgb(var(--ac)/.35)]">Next question</button>
        </div>
      )}
      <div className="border-t border-white/5 pt-3">
        <p className="mb-2 text-xs text-slate-500">AI can make mistakes. Report this question:</p>
        {reportMsg ? <p className="text-xs text-slate-400">{reportMsg}</p> : (
          <div className="flex gap-2">
            {REASONS.map((r) => <button key={r} type="button" onClick={() => report(item, r)} className="min-h-[2.5rem] flex-1 rounded-lg border border-white/10 text-xs text-slate-300 hover:bg-white/5">{r}</button>)}
          </div>
        )}
      </div>
    </div>
  );
}
