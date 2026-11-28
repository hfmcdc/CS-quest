"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { afterSplash, deviceTimezone, enableHelp, enablePush, pushOptedOut, pushSupport, resyncPush } from "@/lib/pushClient";


type Ask = "ask" | "blocked" | "ios" | null;

/**
 * Renders the "allow notifications?" dialog. (Announcements and reminders themselves live in the bell in the top bar.)
 * The dialog opens on every visit (full page load) until notifications are allowed, then never again. Its button is what
 * triggers the browser's own permission prompt, because browsers only allow that after a tap. If the browser has the site
 * blocked, the dialog explains how to unblock it, since a blocked site cannot be asked again by any website.
 * It also, quietly and once per visit, records that the student opened Quest MC today (the evening reminder checks
 * this) and keeps their device timezone and push subscription in sync. No timers decide when anything is sent:
 * the server schedules it.
 */
export default function ReminderManager() {
  const path = usePathname() || "/";
  const [ask, setAsk] = useState<Ask>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const dialogBtn = useRef<HTMLButtonElement>(null);
  const started = useRef(false);
  const quiet = path.startsWith("/signup") || path.startsWith("/blocked") || path.startsWith("/auth");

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
        // Notification permission: already allowed -> quietly keep this device subscribed, never ask again.
        const support = pushSupport();
        if (support === "ok" && Notification.permission === "granted") resyncPush();
        else if (!pushOptedOut()) {
          const next: Ask = support === "ok" ? (Notification.permission === "denied" ? "blocked" : "ask") : support === "ios-needs-install" ? "ios" : null;
          if (next) { await afterSplash(); setAsk(next); }
        }
      } catch { started.current = false; }
    })();
  }, [quiet]);

  useEffect(() => { if (ask) dialogBtn.current?.focus(); }, [ask]);

  const allow = async () => {
    setBusy(true); setNote("");
    const res = await enablePush();
    setBusy(false);
    if (res === "enabled") { setAsk(null); return; }
    if (res === "denied") { setAsk("blocked"); return; }
    if (res === "dismissed") { setAsk(null); return; }        // closed the browser prompt: we ask again next visit
    setNote(enableHelp(res));
  };
  const recheck = async () => {
    setNote("");
    if (typeof Notification !== "undefined" && Notification.permission === "granted") await allow();
    else setNote("Still blocked. Allow notifications for this site in your browser settings, then tap this again.");
  };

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

  return dialog;
}
