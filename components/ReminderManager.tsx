"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { afterSplash, deviceTimezone, enablePush, pushOptedOut, pushSupport, resyncPush } from "@/lib/pushClient";

interface Pending { kind: "morning" | "evening"; day: string; message: string }
interface Announcement { id: number; title: string; body: string }
type Shown = { type: "broadcast"; b: Announcement } | { type: "reminder"; r: Pending } | null;

type Ask = "ask" | "blocked" | "ios" | null;

/**
 * Renders (1) a dialog asking the student to allow notifications and (2) at most one small, dismissible card: an
 * announcement from the admin, or today's reminder (the in-app fallback when a push did not arrive).
 * The dialog opens on every visit (full page load) until notifications are allowed, then never again. Its button is what
 * triggers the browser's own permission prompt, because browsers only allow that after a tap. If the browser has the site
 * blocked, the dialog explains how to unblock it, since a blocked site cannot be asked again by any website.
 * It also, quietly and once per visit, records that the student opened Quest MC today (the evening reminder checks
 * this) and keeps their device timezone and push subscription in sync. No timers decide when anything is sent:
 * the server schedules it.
 */
export default function ReminderManager() {
  const path = usePathname() || "/";
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [reminder, setReminder] = useState<Pending | null>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const dialogBtn = useRef<HTMLButtonElement>(null);
  const started = useRef(false);
  const quiet = path.startsWith("/signup") || path.startsWith("/blocked") || path.startsWith("/auth");

  const check = useCallback(async () => {
    try {
      const [a, r] = await Promise.all([fetch("/api/broadcast", { cache: "no-store" }), fetch("/api/reminders/pending", { cache: "no-store" })]);
      if (a.ok) setAnnouncement((await a.json()).broadcast ?? null);
      if (r.ok) { const { reminder: x } = await r.json(); setReminder(x ? { kind: x.kind, day: x.day, message: x.message } : null); }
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
          if (prefs.timezone !== deviceTimezone()) {
            fetch("/api/reminders", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ timezone: deviceTimezone() }) }).catch(() => {});
          }
        }
        check();
        // Notification permission: already allowed -> quietly keep this device subscribed, never ask again.
        const support = pushSupport();
        if (support === "ok" && Notification.permission === "granted") resyncPush();
        else if (!pushOptedOut()) {
          const next: Ask = support === "ok" ? (Notification.permission === "denied" ? "blocked" : "ask") : support === "ios-needs-install" ? "ios" : null;
          if (next) { await afterSplash(); setAsk(next); }
        }
      } catch { started.current = false; }
    })();
  }, [quiet, check]);

  useEffect(() => {
    if (quiet) return;
    const onVis = () => { if (document.visibilityState === "visible" && started.current) check(); };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [quiet, check]);

  useEffect(() => { if (ask) dialogBtn.current?.focus(); }, [ask]);

  const allow = async () => {
    setBusy(true); setNote("");
    const res = await enablePush();
    setBusy(false);
    if (res === "enabled") { setAsk(null); return; }
    if (res === "denied") { setAsk("blocked"); return; }
    if (res === "dismissed") { setAsk(null); return; }        // closed the browser prompt: we ask again next visit
    setNote("Could not turn on notifications right now. You'll be asked again next time.");
  };
  const recheck = async () => {
    setNote("");
    if (typeof Notification !== "undefined" && Notification.permission === "granted") await allow();
    else setNote("Still blocked. Allow notifications for this site in your browser settings, then tap this again.");
  };

  const shown: Shown = quiet ? null : announcement ? { type: "broadcast", b: announcement } : reminder ? { type: "reminder", r: reminder } : null;
  const dialog = quiet || !ask ? null : (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-4 sm:items-center" role="presentation">
      <div role="dialog" aria-modal="true" aria-labelledby="push-ask-title" className="card w-full max-w-sm p-5 shadow-xl" onKeyDown={(e) => { if (e.key === "Escape") setAsk(null); }}>
        <div className="flex items-center gap-2">
          <Icon name="bell" size={22} className="text-[rgb(var(--ac))]" />
          <h2 id="push-ask-title" className="text-lg font-semibold text-white">Turn on notifications?</h2>
        </div>
        {ask === "ask" && <p className="mt-2 text-sm leading-relaxed text-slate-300">Get a short study reminder each morning and evening, plus important updates from Quest MC, even when the app is closed. You can change this any time in Settings.</p>}
        {ask === "blocked" && <p className="mt-2 text-sm leading-relaxed text-slate-300">Notifications are blocked for Quest MC in your browser. To turn them on, open your browser's site settings (the lock or tune icon next to the address), set Notifications to Allow, then tap the button below.</p>}
        {ask === "ios" && <p className="mt-2 text-sm leading-relaxed text-slate-300">On iPhone and iPad, notifications work once Quest MC is on your Home Screen. Tap Share, then Add to Home Screen, and open Quest MC from there.</p>}
        {note && <p role="alert" className="mt-2 text-sm text-amber-300">{note}</p>}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={() => setAsk(null)}>{ask === "ios" ? "OK" : "Not now"}</button>
          {ask === "ask" && <button ref={dialogBtn} type="button" className="btn-primary" disabled={busy} onClick={allow}>{busy ? "Waiting…" : "Allow notifications"}</button>}
          {ask === "blocked" && <button ref={dialogBtn} type="button" className="btn-primary" disabled={busy} onClick={recheck}>I've allowed it</button>}
        </div>
      </div>
    </div>
  );

  if (!shown) return dialog;

  const post = (url: string, body: object) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
  let title = "", text = "", action: React.ReactNode;

  if (shown.type === "broadcast") {
    title = shown.b.title; text = shown.b.body;
    action = <button type="button" className="btn-ghost !px-2 !py-1 text-xs" onClick={() => { setAnnouncement(null); post("/api/broadcast", { id: shown.b.id }); }}>Got it</button>;
  } else if (shown.type === "reminder") {
    const [t, ...rest] = shown.r.message.split(": ");
    title = t; text = rest.join(": ");
    action = <button type="button" className="btn-ghost !px-2 !py-1 text-xs" onClick={() => { setReminder(null); post("/api/reminders/pending", { kind: shown.r.kind, day: shown.r.day }); }}>Got it</button>;
  }

  return (
    <>
      <div role="status" aria-live="polite" className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-md sm:bottom-6 sm:left-auto sm:right-6 sm:mx-0">
        <div className="card flex items-start gap-3 p-4 shadow-lg">
          <Icon name="bell" size={20} className="mt-0.5 shrink-0 text-[rgb(var(--ac))]" />
          <p className="min-w-0 flex-1 text-sm leading-relaxed text-slate-300"><span className="font-medium text-white">{title}</span><br />{text}</p>
          {action}
        </div>
      </div>
      {dialog}
    </>
  );
}
