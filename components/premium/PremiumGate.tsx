"use client";

import { useEffect, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";
import Wordmark from "@/components/Wordmark";
import RedeemPanel from "@/components/premium/RedeemPanel";
import { ADMIN_HANDLE, ADMIN_INSTAGRAM } from "@/lib/access";

/*
 * PRANK PAGE. Nothing here collects money: there is no card field, UPI ID, QR code or payment provider.
 * "Buy" plays a short fake-processing animation, then a fake failure that sends the friend to message the admin,
 * who reveals the joke and hands over a real access code (redeemed in the panel below).
 */

const SUBJECTS: { title: string; icon: IconName; theme: string; points: string[] }[] = [
  { title: "Biology", icon: "leaf", theme: "theme-bio", points: ["Chapter-wise revision notes", "Syllabus flashcards", "Adaptive MCQ practice", "Challenge mode"] },
  { title: "Physics", icon: "atom", theme: "theme-phys", points: ["Chapter-wise flashcards", "Practice questions", "Equation identification", "Advanced numericals"] },
  { title: "Chemistry", icon: "flask", theme: "theme-chem", points: ["Quick revision notes", "Reaction flashcards", "Adaptive practice", "Challenge mode"] },
  { title: "Mathematics", icon: "sigma", theme: "theme-maths", points: ["Worked examples", "Formula flashcards", "Adaptive practice", "Challenge mode"] },
  { title: "Computer Science", icon: "code", theme: "theme-cs", points: ["Binary files and CSV", "MySQL and Python–SQL", "Theory flashcards", "Practice questions"] },
];

const EXTRAS = ["Unlimited flashcards", "Unlimited practice questions", "Difficulty that adapts to you", "Daily streak tracking", "Study-time dashboard", "Zero ads, zero chai breaks"];
const STEPS = ["Contacting your bank…", `Asking @${ADMIN_HANDLE} to approve…`, "Counting your pocket money…"];

type Stage = "landing" | "processing" | "failed";

export default function PremiumGate() {
  const [stage, setStage] = useState<Stage>("landing");
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (stage !== "processing") return;
    setStep(0);
    const t1 = setTimeout(() => setStep(1), 1300);
    const t2 = setTimeout(() => setStep(2), 2600);
    const t3 = setTimeout(() => setStage("failed"), 4000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [stage]);

  return (
    <main className="page-enter mx-auto max-w-5xl px-5 py-10 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="text-lg text-cyan-200"><Wordmark /></p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-6xl">Go Premium. Top the board.</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-400">All four subjects, every flashcard and every practice set, unlocked for Class XII.</p>
      </header>

      {/* Price + purchase */}
      <section aria-labelledby="price-title" className="card mb-6 p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="price-title" className="text-sm text-slate-400">Premium · lifetime access</h2>
            <p className="mt-2 flex items-baseline gap-3">
              <span className="text-6xl font-semibold tracking-tight text-white">₹999</span>
              <span className="text-xl text-slate-500 line-through">₹4,999</span>
            </p>
            <p className="mt-2 text-sm text-slate-400">Exam-season price. One payment, no renewals.</p>
          </div>

          <div className="w-full sm:max-w-xs">
            {stage === "landing" && (
              <>
                <button type="button" onClick={() => setStage("processing")} className="btn-primary w-full">Buy Premium for ₹999</button>
                <a href="#redeem" className="mt-3 block text-center text-sm text-slate-400 underline underline-offset-2 hover:text-white">I already have an access code</a>
              </>
            )}
            {stage === "processing" && (
              <div role="status" aria-live="polite" className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <span className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-slate-600 border-t-cyan-300" aria-hidden="true" />
                <span className="text-sm text-slate-200">{STEPS[step]}</span>
              </div>
            )}
          </div>
        </div>

        {stage === "failed" && (
          <div role="alert" className="a-rise mt-6 rounded-2xl border border-rose-400/30 bg-rose-400/[0.06] p-5">
            <div className="flex items-start gap-3">
              <Icon name="warn" size={22} className="mt-0.5 text-rose-300" />
              <div>
                <h3 className="text-lg font-semibold text-white">Payment could not be completed</h3>
                <p className="mt-1 text-sm text-slate-400">Error PQ-402: admin approval pending. No money was charged.</p>
                <p className="mt-3 max-w-lg leading-relaxed text-slate-300">Your purchase needs approval from the admin. Message <strong className="font-semibold text-white">@{ADMIN_HANDLE}</strong> to complete it.</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href={ADMIN_INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn-primary">Message @{ADMIN_HANDLE}</a>
                  <button type="button" onClick={() => setStage("landing")} className="btn-ghost">Try again</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Subjects */}
      <section aria-labelledby="subjects-title" className="mb-6">
        <h2 id="subjects-title" className="mb-4 text-xl font-semibold text-white">Four subjects, one pass</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUBJECTS.map((s) => (
            <article key={s.title} className={`card ${s.theme} p-5`}>
              <span className="tile"><Icon name={s.icon} size={22} /></span>
              <h3 className="mt-4 text-lg font-semibold text-white">{s.title}</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-400">
                {s.points.map((p) => <li key={p} className="flex gap-2"><Icon name="check" size={16} className="mt-0.5 text-[rgb(var(--ac))]" />{p}</li>)}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Everything included */}
      <section aria-labelledby="extras-title" className="card mb-6 p-6">
        <h2 id="extras-title" className="mb-4 text-xl font-semibold text-white">Everything included</h2>
        <ul className="grid gap-x-8 gap-y-3 text-slate-300 sm:grid-cols-2">
          {EXTRAS.map((f) => <li key={f} className="flex gap-2.5"><Icon name="spark" size={18} className="mt-0.5 text-cyan-300" />{f}</li>)}
        </ul>
      </section>

      <RedeemPanel />
    </main>
  );
}
