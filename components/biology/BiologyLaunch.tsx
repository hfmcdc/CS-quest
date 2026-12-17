"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BIOLOGY_LAUNCH_AT } from "@/lib/launch";

const UNITS = [
  { label: "Days", seconds: 86400, mod: Infinity },
  { label: "Hours", seconds: 3600, mod: 24 },
  { label: "Minutes", seconds: 60, mod: 60 },
  { label: "Seconds", seconds: 1, mod: 60 },
];
const CHIPS = ["Reproduction", "Genetics & Evolution", "Human Welfare", "Biotechnology", "Ecology"];
const FLAG = "bio-launch-redirect";

/** The page non-admin students see until launch. The server (middleware) decides who can enter Biology; this page is only the countdown. */
export default function BiologyLaunch() {
  const [now, setNow] = useState<number | null>(null);
  const [local, setLocal] = useState("");
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = window.setInterval(tick, 1000);
    try {
      const d = new Date(BIOLOGY_LAUNCH_AT);
      if (new Date().getTimezoneOffset() !== -330) setLocal(d.toLocaleString([], { dateStyle: "long", timeStyle: "short" }));
    } catch { /* ignore */ }
    return () => window.clearInterval(t);
  }, []);

  const live = now !== null && now >= BIOLOGY_LAUNCH_AT;
  const remaining = now === null ? null : Math.max(0, Math.floor((BIOLOGY_LAUNCH_AT - now) / 1000));

  // At launch, open Biology automatically (a short random delay spreads the load). One automatic try only: if the
  // server clock is still behind this device's clock the redirect would bounce back, so then the button is shown instead.
  useEffect(() => {
    if (!live) return;
    let last = 0;
    try { last = Number(sessionStorage.getItem(FLAG) || 0); } catch { /* ignore */ }
    if (Date.now() - last < 60_000) { setStuck(true); return; }
    const t = window.setTimeout(() => {
      try { sessionStorage.setItem(FLAG, String(Date.now())); } catch { /* ignore */ }
      window.location.replace("/biology");
    }, 800 + Math.random() * 2500);
    return () => window.clearTimeout(t);
  }, [live]);

  return (
    <main className="theme-bio bio-launch-page mx-auto flex min-h-[calc(100dvh-7rem)] max-w-4xl flex-col items-center justify-center px-5 py-12 text-center sm:min-h-[calc(100dvh-9rem)]">
      <div className="bio-orbit" aria-hidden="true"><span>🧬</span></div>
      <p className="bio-eyebrow">{live ? "IT'S TIME" : "THE FINAL QUEST IS COMING"}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">Biology Quest</h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
        {live ? "Biology is live. Opening it now…" : "All 13 CBSE Class XII Biology chapters, built to the 2026–27 syllabus, open for everyone on 29 November at 5:00 PM IST."}
      </p>

      <section className="bio-countdown-card card mt-9 w-full max-w-2xl p-5 sm:p-8" aria-label="Biology Quest launch countdown">
        <p className="bio-eyebrow">{live ? "LAUNCHED" : "LAUNCH COUNTDOWN"}</p>
        {live ? (
          <div className="mt-5">
            <p className="text-2xl font-semibold text-white">Biology Quest is live</p>
            <a href="/biology" className="btn-primary mt-5 inline-flex">Open Biology <span aria-hidden="true" className="ml-1">→</span></a>
            {stuck && <p className="mt-3 text-sm text-slate-400">If this page keeps showing, wait a few seconds and press the button again.</p>}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4" aria-live="off">
            {UNITS.map(({ label, seconds, mod }) => {
              const value = remaining === null ? "--" : String(Math.floor(remaining / seconds) % mod).padStart(2, "0");
              return (
                <div className="bio-countdown-unit" key={label}>
                  <span className="bio-countdown-number mono">{value}</span>
                  <span className="mt-2 block text-[10px] font-medium uppercase tracking-[.14em] text-slate-400 sm:text-xs">{label}</span>
                </div>
              );
            })}
          </div>
        )}
        <p className="mt-6 text-sm text-slate-400">29 November 2026 <span className="mx-1 text-slate-600">·</span> 5:00 PM IST</p>
        {local && !live && <p className="mt-1 text-xs text-slate-500">Your local time: {local}</p>}
      </section>

      <ul className="mt-6 flex max-w-2xl flex-wrap justify-center gap-2" aria-label="Biology units">
        {CHIPS.map((c) => <li key={c} className="chip">{c}</li>)}
      </ul>
      <p className="mt-4 max-w-md text-sm text-slate-500">Notes, flashcards, adaptive MCQs and challenge questions for every chapter. This page opens Biology by itself when the countdown ends.</p>

      <Link href="/" className="btn-ghost mt-7">← Back to subjects</Link>
    </main>
  );
}
