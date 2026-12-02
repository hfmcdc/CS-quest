"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { Rich } from "@/components/maths/MathText";
import { SUBJECT_THEME } from "@/lib/access";
import { chapterTitle } from "@/lib/tests/chapters";
import { FORMAT_INFO, TEST_SUBJECT_LABEL } from "@/lib/tests/config";
import type { AttemptView } from "@/lib/tests/types";

const L = ["A", "B", "C", "D", "E", "F"];

export default function ResultView({ att }: { att: AttemptView }) {
  const r = att.result;
  const invalid = att.review === "invalidated";
  const attempted = r ? r.correct + r.wrong : 0;
  const accuracy = attempted ? Math.round((r!.correct / attempted) * 100) : 0;
  const heading = att.status === "expired" ? "Time's up. Your test was submitted." : att.status === "terminated" ? "Test ended" : "Test submitted";

  return (
    <main className={`page-enter mx-auto max-w-3xl px-5 py-8 sm:py-12 ${SUBJECT_THEME[att.subject]}`}>
      <p className="text-sm text-slate-400">{TEST_SUBJECT_LABEL[att.subject]} · {FORMAT_INFO[att.format].label}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{heading}</h1>
      <p className="mt-1 text-slate-400">{chapterTitle(att.subject, att.chapter)}</p>

      {invalid && <p role="status" className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-rose-100">The admin invalidated this attempt after review, so it has no score.</p>}
      {!invalid && att.integrity === "suspicious" && att.review !== "valid" && (
        <p role="status" className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-amber-100">This attempt was flagged for leaving the test screen and is waiting for the admin's review.</p>
      )}
      {att.review === "valid" && att.integrity === "suspicious" && <p role="status" className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-emerald-100">The admin reviewed the flag and cleared this attempt.</p>}

      {r && !invalid && (
        <section className="card mt-5 p-5 sm:p-6" aria-label="Score">
          <p className="text-sm text-slate-400">Your score</p>
          <p className="mt-1 text-5xl font-bold tracking-tight text-white tabular-nums">{r.score}<span className="text-2xl font-medium text-slate-500"> / {att.maxScore}</span></p>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
            {[["Correct", r.correct, "text-emerald-300"], ["Wrong", r.wrong, "text-rose-300"], ["Skipped", r.unattempted, "text-slate-300"], ["Accuracy", `${accuracy}%`, "text-white"]].map(([k, v, c]) => (
              <div key={k as string} className="rounded-xl border border-white/10 p-3"><dt className="text-xs text-slate-400">{k}</dt><dd className={`text-xl font-semibold tabular-nums ${c}`}>{v}</dd></div>
            ))}
          </dl>
          {att.format === "exam" && <p className="mt-3 text-xs text-slate-500">Marking: +{att.marksCorrect} correct, {att.marksWrong} wrong, 0 skipped.</p>}
        </section>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/test" className="btn-primary">Take another test</Link>
        <Link href="/" className="btn-ghost">Home</Link>
      </div>

      {att.key && (
        <section className="mt-8" aria-labelledby="rev-h">
          <h2 id="rev-h" className="mb-3 text-lg font-semibold text-white">Review your answers</h2>
          <ol className="space-y-2.5">
            {att.questions.map((q, i) => {
              const k = att.key![q.id]; const chosen = att.answers[q.id];
              const state = chosen === undefined ? "skipped" : chosen === k.a ? "correct" : "wrong";
              const tone = state === "correct" ? "text-emerald-300" : state === "wrong" ? "text-rose-300" : "text-slate-400";
              return (
                <li key={q.id} className="card p-0">
                  <details className="group">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3">
                      <span className={`w-16 shrink-0 text-sm font-semibold ${tone}`}>Q{i + 1}</span>
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-200">{q.q.replace(/\$/g, "")}</span>
                      <span className={`shrink-0 text-xs ${tone}`}>{state === "correct" ? "Correct" : state === "wrong" ? "Wrong" : "Skipped"}</span>
                    </summary>
                    <div className="space-y-3 border-t border-white/10 px-4 py-4 text-sm">
                      <div className="leading-relaxed text-slate-100"><Rich text={q.q} /></div>
                      {q.show && <pre className="overflow-x-auto rounded-lg border border-white/10 p-3 text-xs text-slate-200">{q.show}</pre>}
                      <ul className="space-y-1.5">
                        {q.options.map((o, oi) => (
                          <li key={oi} className={`flex gap-2 rounded-lg border px-3 py-2 ${oi === k.a ? "border-emerald-400/40 bg-emerald-400/10" : oi === chosen ? "border-rose-400/40 bg-rose-400/10" : "border-white/10"} ${q.mono ? "font-mono text-xs" : ""}`}>
                            <span className="font-semibold text-slate-400">{L[oi]}</span><span className="min-w-0 flex-1"><Rich text={o} /></span>
                            {oi === k.a && <Icon name="check" size={16} className="text-emerald-300" />}
                          </li>
                        ))}
                      </ul>
                      {k.w && <p className="leading-relaxed text-slate-300"><strong className="text-white">Why: </strong><Rich text={k.w} /></p>}
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </main>
  );
}
