"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface Item { id: string; topic: string; difficulty: number; question: string; options: string[] }
interface Result { correct: boolean; answer: number; explanation: string }
type Screen = { kind: "loading" } | { kind: "ready"; item: Item; level: number } | { kind: "none"; reason: string } | { kind: "error" };

const LEVEL = ["", "Easy", "Medium", "Hard"];
const NONE_TEXT: Record<string, string> = {
  user_limit: "You have used today's AI question limit. Come back tomorrow.",
  app_limit: "AI questions are resting for today. Please try again tomorrow.",
  busy: "New questions are being written right now. Wait a few seconds and try again.",
};

// The AI writes powers like 10^-2. Show them as 10⁻² so they are easy to read.
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "−": "⁻", "+": "⁺" };
const pretty = (s: string) => s.replace(/\^\(?([+\-−]?\d+)\)?/g, (_m, n: string) => Array.from(n).map((c) => SUP[c] ?? c).join(""));

/** AI-made MCQs. Not counted in Home or Progress percentages. The answer is checked on the server. */
export default function AIPractice({ subject, chapter }: { subject: string; chapter: string }) {
  const [screen, setScreen] = useState<Screen>({ kind: "loading" });
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [reported, setReported] = useState(false);
  const [reportFailed, setReportFailed] = useState(false);
  const refilling = useRef(false);

  // Quietly ask the server to write new questions while the student is answering.
  const refill = useCallback(() => {
    if (refilling.current) return;
    refilling.current = true;
    fetch(`/api/ai/mcq/refill?subject=${subject}&chapter=${chapter}`, { method: "POST", keepalive: true })
      .catch(() => {})
      .finally(() => { refilling.current = false; });
  }, [subject, chapter]);

  const next = useCallback(() => {
    setScreen({ kind: "loading" }); setPicked(null); setResult(null); setReported(false); setReportFailed(false);
    fetch(`/api/ai/mcq/next?subject=${subject}&chapter=${chapter}`, { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const j = await r.json();
        if (j.status === "ready") {
          setScreen({ kind: "ready", item: j.item, level: j.level });
          if (j.refill) refill();
        } else setScreen({ kind: "none", reason: j.reason ?? "no_questions" });
      })
      .catch(() => setScreen({ kind: "error" }));
  }, [subject, chapter, refill]);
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
    setReportFailed(false);
    const r = await fetch("/api/ai/mcq/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ item_id: item.id, reason }) });
    if (r.ok) setReported(true); else setReportFailed(true);
  };

  if (screen.kind === "loading") return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5" role="status">
      <div className="h-5 w-3/4 animate-pulse rounded bg-white/10" />
      <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
      <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
      <p className="text-sm text-slate-400">Getting your question… if a new one is being written, it can take up to 30 seconds.</p>
    </div>
  );
  if (screen.kind === "error") return (
    <div className="rounded-2xl border border-rose-400/30 bg-rose-400/10 p-5 text-sm text-rose-200" role="alert">
      Something went wrong. <button type="button" onClick={next} className="underline">Try again</button>
    </div>
  );
  if (screen.kind === "none") return (
    <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-slate-300">
      <p>{NONE_TEXT[screen.reason] ?? "No AI questions are available for this chapter right now."}</p>
      {!["user_limit", "app_limit"].includes(screen.reason) && (
        <button type="button" onClick={next} className="min-h-[2.75rem] w-full rounded-xl bg-[rgb(var(--ac)/.14)] font-medium text-[rgb(var(--ac))] shadow-[inset_0_0_0_1px_rgb(var(--ac)/.35)]">Try again</button>
      )}
    </div>
  );

  const { item, level } = screen;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full border border-[rgb(var(--ac)/.5)] px-2 py-0.5 font-semibold text-[rgb(var(--ac))]">AI</span>
        <span className="text-slate-500">{item.topic} · Your level: {LEVEL[level]} · Not counted in your progress</span>
      </div>
      <p className="text-lg text-white">{pretty(item.question)}</p>
      <div className="space-y-2">
        {item.options.map((o, i) => {
          const done = !!result;
          const right = done && i === result!.answer;
          const wrong = done && picked === i && !result!.correct;
          return (
            <button key={i} type="button" disabled={done || busy} onClick={() => choose(item, i)}
              className={`min-h-[3rem] w-full rounded-xl border px-4 py-2 text-left text-sm ${right ? "border-emerald-400/60 bg-emerald-400/10 text-emerald-100" : wrong ? "border-rose-400/60 bg-rose-400/10 text-rose-100" : "border-white/10 bg-white/[0.03] text-slate-200 hover:bg-white/5"}`}>
              {pretty(o)}
            </button>
          );
        })}
      </div>
      {result && (
        <div className="space-y-3">
          <p className={`text-sm font-medium ${result.correct ? "text-emerald-300" : "text-rose-300"}`}>{result.correct ? "Correct!" : "Not quite."}</p>
          <p className="text-sm text-slate-300">{pretty(result.explanation)}</p>
          <button type="button" onClick={next} className="min-h-[3rem] w-full rounded-xl bg-[rgb(var(--ac)/.14)] text-sm font-semibold text-[rgb(var(--ac))] shadow-[inset_0_0_0_1px_rgb(var(--ac)/.35)]">Next question</button>
        </div>
      )}

      <div className="rounded-2xl border border-amber-400/50 bg-amber-400/10 p-4">
        {reported ? (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-amber-100">Thank you! Your report was sent. We will check this question.</p>
            <button type="button" onClick={next} className="min-h-[3rem] w-full rounded-xl bg-amber-400 text-sm font-semibold text-slate-900">Next question</button>
          </div>
        ) : (
          <>
            <p className="mb-3 text-sm font-semibold text-amber-100">⚠ Is something wrong with this question? Tell us:</p>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => report(item, "Out of syllabus")} className="min-h-[3.25rem] rounded-xl bg-amber-400 px-2 text-sm font-bold text-slate-900 hover:bg-amber-300">Out of syllabus</button>
              <button type="button" onClick={() => report(item, "Wrong question")} className="min-h-[3.25rem] rounded-xl bg-rose-500 px-2 text-sm font-bold text-white hover:bg-rose-400">Wrong question</button>
            </div>
            {reportFailed && <p className="mt-2 text-xs text-rose-200">Could not send the report. Please try again.</p>}
          </>
        )}
      </div>
    </div>
  );
}
