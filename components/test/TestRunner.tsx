"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { Rich } from "@/components/maths/MathText";
import ResultView from "@/components/test/ResultView";
import ViolationScreen from "@/components/test/ViolationScreen";
import { useTabGuard, type GuardResult } from "@/components/test/useTabGuard";
import { SUBJECT_THEME } from "@/lib/access";
import { chapterTitle } from "@/lib/tests/chapters";
import { TEST_SUBJECT_LABEL } from "@/lib/tests/config";
import type { AttemptView } from "@/lib/tests/types";

const L = ["A", "B", "C", "D", "E", "F"];
const fmt = (ms: number) => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
type Save = "saved" | "saving" | "offline";

export default function TestRunner({ id }: { id: string }) {
  const [att, setAtt] = useState<AttemptView | null>(null);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [idx, setIdx] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [save, setSave] = useState<Save>("saved");
  const [final, setFinal] = useState<AttemptView | null>(null);
  const [violation, setViolation] = useState<{ strike: number; restrictedUntil: string | null } | null>(null);

  const pending = useRef<Record<string, number | null>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitted = useRef(false);
  const answersRef = useRef(answers); answersRef.current = answers;
  const deadline = useRef<{ perf: number; epoch: number } | null>(null);

  const running = !!att && att.status === "in_progress" && !final && !violation;

  // ---- load (also how a refresh resumes: the server clock decides what is left)
  useEffect(() => {
    let dead = false;
    fetch(`/api/tests/${id}`, { cache: "no-store" })
      .then(async (r) => (r.ok ? r.json() : Promise.reject(r.status === 404 ? "This test was not found." : (await r.json().catch(() => ({}))).error ?? "Could not load the test.")))
      .then((a: AttemptView) => {
        if (dead) return;
        if (!a || !Array.isArray(a.questions) || a.questions.length === 0 || !a.questions.every((q) =>
          q && typeof q.id === "string" && typeof q.q === "string" && Array.isArray(q.options) && q.options.length > 0,
        )) {
          setError("The test questions could not be loaded. Return to tests and start again.");
          return;
        }
        setAtt(a); setAnswers(a.answers ?? {});
        if (a.violation) { setViolation({ strike: a.violation.strike, restrictedUntil: a.violation.restrictedUntil }); return; }
        if (a.status !== "in_progress") { setFinal(a); return; }
        const left = Date.parse(a.expiresAt) - Date.parse(a.now);
        if (!Number.isFinite(left)) {
          setError("The test timer could not be loaded. Return to tests and start again.");
          return;
        }
        deadline.current = { perf: performance.now() + left, epoch: Date.now() + left };
        setRemaining(left);
      })
      .catch((e) => !dead && setError(typeof e === "string" ? e : "Could not load the test. Check your connection and refresh."));
    return () => { dead = true; };
  }, [id]);

  // ---- distraction-free: hide the app menus while the test is on screen
  useEffect(() => {
    const root = document.documentElement;
    const prev = {
      focus: root.getAttribute("data-focus"),
      testScreen: root.getAttribute("data-test-screen"),
      overscroll: root.style.overscrollBehavior,
    };
    root.setAttribute("data-focus", "on");
    root.setAttribute("data-test-screen", "on");
    root.style.overscrollBehavior = "none"; // no pull-to-refresh or bounce during the test
    return () => {
      if (prev.focus === null) root.removeAttribute("data-focus");
      else root.setAttribute("data-focus", prev.focus);
      if (prev.testScreen === null) root.removeAttribute("data-test-screen");
      else root.setAttribute("data-test-screen", prev.testScreen);
      root.style.overscrollBehavior = prev.overscroll;
    };
  }, []);

  // ---- leaving by accident (close tab, back) asks first
  useEffect(() => {
    if (!running) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [running]);

  // ---- autosave
  const flush = useCallback(async () => {
    const batch = pending.current;
    if (!Object.keys(batch).length) return true;
    pending.current = {};
    setSave("saving");
    try {
      const r = await fetch(`/api/tests/${id}/answers`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: batch }) });
      if (!r.ok) throw new Error();
      setSave("saved"); return true;
    } catch {
      pending.current = { ...batch, ...pending.current }; setSave("offline"); return false;
    }
  }, [id]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => { if (Object.keys(pending.current).length) flush(); }, 5000); // retry while offline
    return () => clearInterval(t);
  }, [running, flush]);

  const choose = (qid: string, i: number) => {
    const same = answersRef.current[qid] === i;
    setAnswers((a) => { const n = { ...a }; if (same) delete n[qid]; else n[qid] = i; return n; });
    pending.current[qid] = same ? null : i;
    setSave("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 400);
  };

  // ---- submit (manual or automatic). The server grades, and a second call returns the same result.
  const submit = useCallback(async (auto: boolean) => {
    if (submitted.current) return;
    submitted.current = true; setSubmitting(true); setSubmitError("");
    for (let attempt = 0; attempt < (auto ? 8 : 1); attempt++) {
      try {
        const r = await fetch(`/api/tests/${id}/submit`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: answersRef.current }) });
        if (!r.ok) throw new Error();
        const a: AttemptView = await r.json();
        setConfirm(false); setFinal(a); setSubmitting(false); return;
      } catch { await new Promise((res) => setTimeout(res, 1500)); }
    }
    submitted.current = false; setSubmitting(false);
    setSubmitError("Could not submit. Check your connection and try again. Your answers are saved.");
  }, [id]);

  // ---- countdown: shows the smaller of a monotonic and a wall-clock estimate; the server is still the authority
  useEffect(() => {
    if (!running || !deadline.current) return;
    const tick = () => {
      const d = deadline.current!;
      const left = Math.max(0, Math.min(d.perf - performance.now(), d.epoch - Date.now()));
      setRemaining(left);
      if (left <= 0) submit(true);
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [running, submit]);

  // ---- integrity: a confirmed tab switch ends the attempt (decided and recorded by the server)
  const onGuard = useCallback(async (g: GuardResult) => {
    if (g.action === "terminated" || g.action === "restricted") {
      submitted.current = true;
      setViolation({ strike: g.strike ?? 1, restrictedUntil: g.restrictedUntil ?? null });
    } else if (g.action === "expired" || g.action === "finished") {
      submit(true);
    }
  }, [submit]);
  useTabGuard(id, running, onGuard);

  // ---- keyboard: arrows to move, 1-4 / A-D to answer
  useEffect(() => {
    if (!running || confirm) return;
    const h = (e: KeyboardEvent) => {
      if (!att || (e.target as HTMLElement)?.tagName === "INPUT") return;
      const q = att.questions[idx];
      if (!q) return;
      if (e.key === "ArrowRight") setIdx((i) => Math.min(att.questions.length - 1, i + 1));
      else if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
      else { const n = "1234".indexOf(e.key); const m = "abcd".indexOf(e.key.toLowerCase()); const k = n >= 0 ? n : m; if (k >= 0 && k < q.options.length) choose(q.id, k); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  const counts = useMemo(() => {
    const questions = Array.isArray(att?.questions) ? att.questions : [];
    const total = questions.length;
    const answered = questions.filter((q) => answers[q.id] !== undefined).length;
    return { total, answered, unanswered: total - answered, markedCount: marked.size };
  }, [att, answers, marked]);

  if (error) return <main className="mx-auto max-w-xl px-5 py-16"><p role="alert" className="card p-5 text-rose-300">{error}</p><a href="/test" className="btn-ghost mt-4 inline-flex">Back to tests</a></main>;
  if (violation) return <ViolationScreen strike={violation.strike} restrictedUntil={violation.restrictedUntil} />;
  if (final) return <ResultView att={final} />;
  if (!att || remaining === null) return <main className="mx-auto max-w-xl px-5 py-16 text-slate-400">Loading your test…</main>;
  if (!Array.isArray(att.questions) || att.questions.length === 0) return <main className="mx-auto max-w-xl px-5 py-16"><p role="alert" className="card p-5 text-rose-300">No questions were returned for this test. Return to tests and start again.</p><a href="/test" className="btn-ghost mt-4 inline-flex">Back to tests</a></main>;

  const q = att.questions[idx];
  if (!q) return <main className="mx-auto max-w-xl px-5 py-16"><p role="alert" className="card p-5 text-rose-300">This question is unavailable. Return to tests and resume the attempt.</p><a href="/test" className="btn-ghost mt-4 inline-flex">Back to tests</a></main>;
  const chosen = answers[q.id];
  const low = remaining < 5 * 60_000, critical = remaining < 60_000;
  const timeTone = critical ? "text-rose-300 border-rose-400/50 bg-rose-400/10" : low ? "text-amber-300 border-amber-400/40 bg-amber-400/10" : "text-white border-white/15";

  const MapGrid = (
    <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5" role="list" aria-label="Question map">
      {att.questions.map((x, i) => {
        const a = answers[x.id] !== undefined, m = marked.has(x.id), cur = i === idx;
        return (
          <button key={x.id} role="listitem" type="button" aria-label={`Question ${i + 1}, ${a ? "answered" : "not answered"}${m ? ", marked" : ""}`} aria-current={cur ? "true" : undefined}
            onClick={() => { setIdx(i); setMapOpen(false); }}
            className={`relative h-11 rounded-lg border text-sm font-semibold tabular-nums ${cur ? "border-[rgb(var(--ac))] ring-2 ring-[rgb(var(--ac)/.5)]" : "border-white/15"} ${a ? "bg-[rgb(var(--ac)/.22)] text-white" : "text-slate-300"}`}>
            {i + 1}{m && <span aria-hidden className="absolute right-1 top-1 h-2 w-2 rounded-full bg-amber-300" />}
          </button>
        );
      })}
    </div>
  );
  const Legend = <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400"><span>Filled = answered</span><span>● Marked for review</span></p>;

  return (
    <div className={`${SUBJECT_THEME[att.subject]} flex h-[100dvh] flex-col overflow-hidden`}>
      <header className="z-30 shrink-0 border-b border-white/10" style={{ paddingTop: "env(safe-area-inset-top)", background: "var(--bg)" }}>
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{chapterTitle(att.subject, att.chapter)}</p>
            <p className="truncate text-xs text-slate-400">{TEST_SUBJECT_LABEL[att.subject]} · Question {idx + 1} of {counts.total} · <span aria-live="polite">{save === "saved" ? "Saved" : save === "saving" ? "Saving…" : "Not saved, retrying"}</span></p>
          </div>
          <div role="timer" aria-label="Time remaining" className={`rounded-xl border px-3 py-1.5 font-mono text-lg font-semibold tabular-nums ${timeTone}`}>{fmt(remaining)}</div>
          <button type="button" className="btn-primary hidden !min-h-10 !px-4 text-sm lg:inline-flex" onClick={() => setConfirm(true)}>Submit</button>
        </div>
        <div className="pbar !h-1 !rounded-none" aria-hidden><i style={{ width: `${(counts.answered / Math.max(1, counts.total)) * 100}%` }} /></div>
      </header>

      {/* Locked layout: header, question panel and controls are always in the same place. Nothing here changes size between questions;
          if a long question does not fit, only the inside of the question panel scrolls, and Previous / Next stay on screen. */}
      <main className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 gap-5 px-3 py-3 sm:px-6 lg:grid lg:grid-cols-[1fr_19rem]">
        <section aria-labelledby="q-h" className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="card flex min-h-0 flex-1 flex-col p-4 sm:p-6">
            <div className="flex shrink-0 items-center justify-between gap-3">
              <h1 id="q-h" className="text-sm font-semibold text-[rgb(var(--ac))]">Question {idx + 1}</h1>
              <button type="button" aria-pressed={marked.has(q.id)} onClick={() => setMarked((s) => { const n = new Set(s); if (n.has(q.id)) n.delete(q.id); else n.add(q.id); return n; })}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${marked.has(q.id) ? "border-amber-300/50 bg-amber-300/10 text-amber-200" : "border-white/15 text-slate-400"}`}>{marked.has(q.id) ? "Marked" : "Mark for review"}</button>
            </div>
            <div className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
              <div className="text-base leading-relaxed text-white sm:text-xl"><Rich text={q.q} /></div>
              {q.show && <pre className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-black/20 p-3 text-sm leading-relaxed text-slate-100">{q.show}</pre>}
              <div className="mt-4 grid gap-2" role="group" aria-label="Answer choices">
                {q.options.map((o, i) => {
                  const on = chosen === i;
                  return (
                    <button key={i} type="button" aria-pressed={on} onClick={() => choose(q.id, i)}
                      className={`flex min-h-12 items-start gap-3 rounded-xl border p-3 text-left transition active:scale-[.99] ${on ? "border-[rgb(var(--ac))] bg-[rgb(var(--ac)/.14)]" : "border-white/15 hover:border-white/30"} ${q.mono ? "font-mono text-sm" : ""}`}>
                      <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${on ? "border-[rgb(var(--ac))] bg-[rgb(var(--ac))] text-[color:var(--on-ac)]" : "border-white/25 text-slate-300"}`}>{L[i]}</span>
                      <span className="min-w-0 flex-1 pt-0.5 leading-relaxed text-slate-100"><Rich text={o} /></span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mt-2 flex shrink-0 justify-end">
              <button type="button" className="text-sm text-slate-400 underline-offset-2 hover:underline disabled:opacity-40" disabled={chosen === undefined} onClick={() => choose(q.id, chosen)}>Clear answer</button>
            </div>
          </div>
        </section>

        <aside aria-label="Question map" className="hidden min-h-0 lg:block">
          <div className="card flex h-full max-h-full flex-col p-4">
            <h2 className="mb-3 shrink-0 text-sm font-semibold text-white">Questions · {counts.answered}/{counts.total} answered</h2>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{MapGrid}</div>
            <div className="shrink-0">{Legend}</div>
          </div>
        </aside>
      </main>

      {/* Controls: pinned to the bottom on every screen size */}
      <nav aria-label="Question controls" className="z-30 shrink-0 border-t border-white/10" style={{ paddingBottom: "env(safe-area-inset-bottom)", background: "var(--card)" }}>
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2.5 sm:px-6">
          <button type="button" className="btn-ghost !min-h-12 !px-4" aria-label="Previous question" disabled={idx === 0} onClick={() => setIdx(idx - 1)}><Icon name="back" size={18} /><span className="hidden sm:inline">Previous</span></button>
          <button type="button" className="btn-ghost !min-h-12 flex-1 lg:hidden" onClick={() => setMapOpen(true)}>Map · {counts.answered}/{counts.total}</button>
          <span className="hidden flex-1 lg:block" />
          {idx === counts.total - 1
            ? <button type="button" className="btn-primary !min-h-12 !px-5" onClick={() => setConfirm(true)}>Submit</button>
            : <button type="button" className="btn-primary !min-h-12 !px-4" aria-label="Next question" onClick={() => setIdx(idx + 1)}><span className="hidden sm:inline">Next</span><Icon name="forward" size={18} /></button>}
        </div>
      </nav>

      {mapOpen && (
        <div className="fixed inset-0 z-40 flex items-end bg-black/60 lg:hidden" onClick={() => setMapOpen(false)}>
          <div role="dialog" aria-modal="true" aria-label="Question map" className="card max-h-[80vh] w-full overflow-y-auto !rounded-b-none p-5" style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 1.25rem)" }} onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-white">Questions · {counts.answered}/{counts.total} answered</h2><button type="button" className="btn-ghost !min-h-10" onClick={() => setMapOpen(false)}>Close</button></div>
            {MapGrid}{Legend}
            <button type="button" className="btn-primary mt-5 w-full" onClick={() => { setMapOpen(false); setConfirm(true); }}>Submit test</button>
          </div>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="sub-h" className="card w-full max-w-md p-6">
            <h2 id="sub-h" className="text-xl font-semibold text-white">Submit your test?</h2>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[["Answered", counts.answered], ["Unanswered", counts.unanswered], ["Marked", counts.markedCount]].map(([k, v]) => (
                <div key={k as string} className="rounded-xl border border-white/10 p-3"><dt className="text-xs text-slate-400">{k}</dt><dd className="text-xl font-semibold tabular-nums text-white">{v}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">{counts.unanswered > 0 ? `${counts.unanswered} question${counts.unanswered === 1 ? " is" : "s are"} still unanswered. ` : ""}You can't change answers after submitting. Time left: {fmt(remaining)}.</p>
            {submitError && <p role="alert" className="mt-3 text-sm text-rose-300">{submitError}</p>}
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" className="btn-ghost" disabled={submitting} onClick={() => setConfirm(false)}>Keep working</button>
              <button type="button" className="btn-primary" disabled={submitting} onClick={() => submit(false)}>{submitting ? "Submitting…" : "Submit test"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
