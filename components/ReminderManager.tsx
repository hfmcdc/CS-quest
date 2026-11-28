"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { deviceTimezone, resyncPush } from "@/lib/pushClient";

interface Pending { kind: "morning" | "evening"; day: string; message: string }

/**
 * Renders at most one small, dismissible reminder (the in-app fallback for when a push was not delivered or
 * is not enabled). It also, quietly and at most once per visit:
 *  - records that the student opened Quest MC today (the evening reminder checks this),
 *  - keeps the device timezone and push subscription in sync (only for students who turned reminders on).
 * No timers decide when reminders fire: the server schedules them.
 */
export default function ReminderManager() {
  const path = usePathname() || "/";
  const [pending, setPending] = useState<Pending | null>(null);
  const started = useRef(false);
  const quiet = path.startsWith("/signup") || path.startsWith("/blocked") || path.startsWith("/auth");

  const check = useCallback(async () => {
    try {
      const r = await fetch("/api/reminders/pending", { cache: "no-store" });
      if (!r.ok) return;
      const { reminder } = await r.json();
      setPending(reminder ? { kind: reminder.kind, day: reminder.day, message: reminder.message } : null);
    } catch { /* offline: try next time */ }
  }, []);

  useEffect(() => {
    if (quiet || started.current) return;
    started.current = true;
    (async () => {
      try {
        const v = await fetch("/api/visit", { method: "POST" });
        if (!v.ok) { started.current = false; return; }          // signed out or paused: nothing to do
        const p = await fetch("/api/reminders", { cache: "no-store" });
        if (p.ok) {
          const prefs = await p.json();
          if ((prefs.morning || prefs.evening) && prefs.timezone !== deviceTimezone()) {
            fetch("/api/reminders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ timezone: deviceTimezone() }) }).catch(() => {});
          }
          if (prefs.morning || prefs.evening) resyncPush();
        }
        check();
      } catch { started.current = false; }
    })();
  }, [quiet, check]);

  // Coming back to the tab later in the day: look again (evening reminders vanish once the goal is done).
  useEffect(() => {
    if (quiet) return;
    const onVis = () => { if (document.visibilityState === "visible" && started.current) check(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [quiet, check]);

  if (!pending || quiet) return null;
  const dismiss = () => {
    const p = pending;
    setPending(null);
    fetch("/api/reminders/pending", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: p.kind, day: p.day }) }).catch(() => {});
  };
  const [title, ...rest] = pending.message.split(": ");
  return (
    <div role="status" aria-live="polite" className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-md sm:bottom-6 sm:left-auto sm:right-6 sm:mx-0">
      <div className="card flex items-start gap-3 p-4 shadow-lg">
        <Icon name="bell" size={20} className="mt-0.5 shrink-0 text-[rgb(var(--ac))]" />
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-slate-300"><span className="font-medium text-white">{title}</span><br />{rest.join(": ")}</p>
        <button type="button" onClick={dismiss} aria-label="Dismiss reminder" className="btn-ghost !px-2 !py-1 text-xs">Got it</button>
      </div>
    </div>
  );
}
