"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { BackLink, PageHeader } from "@/components/ui";
import IntegrityPolicy from "@/components/test/IntegrityPolicy";
import { SUBJECTS } from "@/lib/subjects";
import { openSignInLock, useIsGuest } from "@/lib/guest";
import { SUBJECT_THEME, type StudySubject } from "@/lib/access";
import { FORMAT_INFO, TEST_MINUTES, TEST_QUESTIONS, type TestFormat } from "@/lib/tests/config";
import type { CatalogSubject } from "@/lib/tests/types";

type Step = "subject" | "chapter" | "confirm";
interface Catalog { subjects: CatalogSubject[]; activeAttemptId: string | null }

const STEPS: Step[] = ["subject", "chapter", "confirm"];
const STEP_LABEL: Record<Step, string> = { subject: "Subject", chapter: "Chapter", confirm: "Start" };

function MemberTestHub() {
  const router = useRouter();
  const [cat, setCat] = useState<Catalog | null>(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState<Step>("subject");
  const [subject, setSubject] = useState<StudySubject | null>(null);
  const [chapter, setChapter] = useState<string | null>(null);
  const [format, setFormat] = useState<TestFormat | null>(null);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/tests/catalog", { cache: "no-store" })
      .then(async (r) => (r.ok ? r.json() : Promise.reject((await r.json().catch(() => ({}))).error ?? "Could not load tests.")))
      .then(setCat)
      .catch((e) => setError(typeof e === "string" ? e : "Could not load tests. Check your connection and refresh."));
  }, []);

  const sub = cat?.subjects.find((s) => s.id === subject);
  const chap = sub?.chapters.find((c) => c.id === chapter);
  const back = () => setStep(STEPS[Math.max(0, STEPS.indexOf(step) - 1)]);

  const start = async () => {
    if (!subject || !chapter || !format || !agree || busy) return;
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/tests/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subject, chapter, format }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(j.error ?? "Could not start the test."); setBusy(false); return; }
      router.push(`/test/${j.attemptId}`);
    } catch { setError("Network problem. Try again."); setBusy(false); }
  };

  return (
    <main className="page-enter mx-auto max-w-3xl px-5 py-6 sm:py-10">
      <PageHeader eyebrow="Test" title="Chapter test" icon={<Icon name="target" size={24} />}>
        {TEST_QUESTIONS} questions in {TEST_MINUTES} minutes. Pick a subject and a chapter.
      </PageHeader>

      {error && <p role="alert" className="card mb-4 p-4 text-rose-300">{error}</p>}
      {!cat && !error && <p className="text-slate-400">Loading…</p>}

      {cat?.activeAttemptId && (
        <Link href={`/test/${cat.activeAttemptId}`} className="card card-link theme-phys mb-5 flex-row items-center gap-4 p-4">
          <span className="tile h-11 w-11 !rounded-xl"><Icon name="play" size={20} /></span>
          <span className="min-w-0 flex-1"><span className="block font-semibold text-white">You have a test in progress</span><span className="block text-sm text-slate-400">The clock is still running. Tap to continue.</span></span>
          <Icon name="chevron" size={18} className="text-slate-500" />
        </Link>
      )}

      {cat && (
        <>
          <ol className="mb-5 grid grid-cols-3 gap-1.5" aria-label="Steps">
            {STEPS.map((s, i) => (
              <li key={s} aria-current={s === step ? "step" : undefined} className={`rounded-lg px-2 py-1.5 text-center text-xs font-medium ${i <= STEPS.indexOf(step) ? "bg-[rgb(var(--ac)/.16)] text-[rgb(var(--ac))]" : "border border-white/10 text-slate-500"}`}>{STEP_LABEL[s]}</li>
            ))}
          </ol>
          {step !== "subject" && <div className="mb-4"><BackLink onClick={back}>Back</BackLink></div>}

          {step === "subject" && (
            <div className="stagger grid gap-3 sm:grid-cols-2">
              {cat.subjects.map((s) => {
                const meta = SUBJECTS.find((m) => m.id === s.id)!;
                const ready = s.chapters.filter((c) => c.available).length;
                return (
                  <button key={s.id} type="button" disabled={s.locked} onClick={() => { setSubject(s.id); setChapter(null); setStep("chapter"); }}
                    className={`card card-link fx-spot ${SUBJECT_THEME[s.id]} min-h-[5.5rem] flex-row items-center gap-4 p-4 text-left disabled:opacity-50`}>
                    <span className="tile h-12 w-12 !rounded-xl !border-0"><Icon name={meta.icon} size={24} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-white">{s.label}</span>
                      <span className="block text-sm text-slate-400">{s.locked ? "Opens when Biology launches" : ready ? `${ready} chapter${ready === 1 ? "" : "s"} ready` : "Tests coming soon"}</span>
                    </span>
                    <Icon name="chevron" size={18} className="shrink-0 text-slate-500" />
                  </button>
                );
              })}
            </div>
          )}

          {step === "chapter" && sub && (
            <div className={SUBJECT_THEME[sub.id]}>
              <h2 className="mb-3 text-lg font-semibold text-white">{sub.label}: choose a chapter</h2>
              <ul className="stagger grid gap-2.5">
                {sub.chapters.map((c) => (
                  <li key={c.id}>
                    <button type="button" disabled={!c.available} onClick={() => { setChapter(c.id); setFormat("mcq"); setAgree(false); setStep("confirm"); }}
                      className="card card-link w-full flex-row items-center gap-3 p-4 text-left disabled:opacity-50">
                      <span className="min-w-0 flex-1 font-medium text-slate-100">{c.title}</span>
                      <span className="chip shrink-0 border-white/15 text-slate-400">{c.available ? "Ready" : "Coming soon"}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === "confirm" && sub && chap && format && (
            <div className={`${SUBJECT_THEME[sub.id]} space-y-4`}>
              <div className="card p-5">
                <p className="text-sm text-slate-400">{sub.label}</p>
                <h2 className="text-xl font-semibold text-white">{chap.title}</h2>
                <p className="mt-1 text-sm text-slate-300">{FORMAT_INFO[format].label}</p>
                <h3 className="mt-4 text-sm font-semibold text-white">Instructions</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-300">
                  <li>{TEST_QUESTIONS} multiple-choice questions, one correct answer each. The {TEST_MINUTES}-minute countdown starts the moment you press Start.</li>
                  <li>Marking: 1 mark for each correct answer. There is no negative marking, so a wrong or skipped answer scores 0.</li>
                  <li>Move between questions freely, change answers any time, and use the question map to jump.</li>
                  <li>Answers are saved as you go. At zero the test is submitted automatically.</li>
                </ul>
              </div>
              <IntegrityPolicy />
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/15 p-4 text-sm text-slate-200">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0" />
                <span><strong className="text-white">I agree to the conditions.</strong> I have read the instructions and rules above, and I will stay on this screen until I submit my test.</span>
              </label>
              <button type="button" className="btn-primary w-full sm:w-auto" disabled={!agree || busy} onClick={start}>{busy ? "Preparing your test…" : `Start test · ${TEST_MINUTES}:00`}</button>
              {!agree && <p className="text-sm text-slate-400">Tick the box above to agree to the conditions. The Start button unlocks after that.</p>}
            </div>
          )}
        </>
      )}
    </main>
  );
}

/** What a visitor who is not signed in sees: the subjects, each locked behind "Sign in to unlock". */
function GuestTestHub() {
  return (
    <main className="page-enter mx-auto max-w-3xl px-5 py-6 sm:py-10">
      <PageHeader eyebrow="Test" title="Chapter test" icon={<Icon name="target" size={24} />}>
        {TEST_QUESTIONS} questions in {TEST_MINUTES} minutes. Sign in to pick a subject and a chapter.
      </PageHeader>
      <div className="stagger grid gap-3 sm:grid-cols-2">
        {SUBJECTS.map((s) => (
          <button key={s.id} type="button" onClick={openSignInLock} className={`card card-link fx-spot ${SUBJECT_THEME[s.id as StudySubject]} min-h-[5.5rem] flex-row items-center gap-4 p-4 text-left`}>
            <span className="tile h-12 w-12 !rounded-xl !border-0"><Icon name={s.icon} size={24} /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-white">{s.title}</span>
              <span className="block text-sm text-slate-400">Chapter tests · sign in to unlock</span>
            </span>
            <Icon name="chevron" size={18} className="shrink-0 text-slate-500" />
          </button>
        ))}
      </div>
    </main>
  );
}

export default function TestHub() {
  const guest = useIsGuest();
  return guest ? <GuestTestHub /> : <MemberTestHub />;
}
