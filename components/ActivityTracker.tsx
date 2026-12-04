"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isGuestNow } from "@/lib/guest";
import { FLUSH_MS, IDLE_MS, STUDY_SUBJECTS, subjectFromPath, type StudySubject } from "@/lib/access";

/**
 * Renders nothing. Counts genuine study time and reports it to the server.
 *
 * Time only accumulates while ALL of these hold:
 *  - the student is inside a subject (home, stats and admin pages never count),
 *  - the tab is visible (a background tab earns nothing),
 *  - there was a real interaction (tap, click, key, scroll) in the last 60 s, so walking away pauses the timer
 *    and it resumes on the next interaction.
 * The server independently caps what each report may claim (see record_activity in supabase/schema.sql).
 */
export default function ActivityTracker() {
  const path = usePathname() || "/";
  const subjectRef = useRef<StudySubject | null>(null);
  const pending = useRef<Partial<Record<StudySubject, number>>>({}); // milliseconds not yet reported

  useEffect(() => { subjectRef.current = subjectFromPath(path); }, [path]);

  useEffect(() => {
    let lastInteraction = 0;
    let lastTick = performance.now();

    const touch = () => { lastInteraction = Date.now(); };
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true, capture: true }));

    const tick = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(now - lastTick, 2000); // a sleeping laptop must not credit the gap
      lastTick = now;
      const s = subjectRef.current;
      if (s && document.visibilityState === "visible" && Date.now() - lastInteraction < IDLE_MS) {
        pending.current[s] = (pending.current[s] ?? 0) + dt;
      }
    }, 1000);

    const flush = (useBeacon = false) => {
      if (isGuestNow()) { pending.current = {}; return; } // visitors who are not signed in earn no study time
      const body: Partial<Record<StudySubject, number>> = {};
      for (const s of STUDY_SUBJECTS) {
        const sec = Math.floor((pending.current[s] ?? 0) / 1000);
        if (sec > 0) { body[s] = sec; pending.current[s] = (pending.current[s] ?? 0) - sec * 1000; }
      }
      if (!Object.keys(body).length) return;
      const payload = JSON.stringify({ seconds: body });

      if (useBeacon && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon("/api/activity", new Blob([payload], { type: "application/json" }));
        return;
      }
      const restore = () => { for (const s of STUDY_SUBJECTS) if (body[s]) pending.current[s] = (pending.current[s] ?? 0) + body[s]! * 1000; };
      fetch("/api/activity", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true })
        .then((r) => {
          // Access was removed (blocked / signed out): leave the study screens right away.
          if (r.status === 401 || r.status === 403) window.location.assign("/");
          else if (!r.ok) restore();
        })
        .catch(restore);
    };

    const every = window.setInterval(() => flush(), FLUSH_MS);
    const onHide = () => { if (document.visibilityState === "hidden") flush(true); };
    const onPageHide = () => flush(true);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      events.forEach((e) => window.removeEventListener(e, touch, { capture: true }));
      window.clearInterval(tick);
      window.clearInterval(every);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  return null;
}
