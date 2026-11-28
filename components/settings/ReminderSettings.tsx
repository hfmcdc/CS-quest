"use client";

import { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { MIN_DAY_SECONDS } from "@/lib/access";
import { countdownText } from "@/lib/reminders";
import { currentSubscription, deviceTimezone, disablePush, enablePush, pushSupport, type PushSupport } from "@/lib/pushClient";

interface Prefs { morning: boolean; evening: boolean; timezone: string; examDate: string | null }
type Perm = "default" | "granted" | "denied" | "none";

function Switch({ on, label, note, onChange, disabled }: { on: boolean; label: string; note: string; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="min-w-0 flex-1">
        <span className="block font-medium text-white">{label}</span>
        <span className="block text-xs leading-relaxed text-slate-400">{note}</span>
      </span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
        className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors disabled:opacity-50 ${on ? "border-[rgb(var(--ac))] bg-[rgb(var(--ac))]" : "border-white/20 bg-white/10"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-0.5"}`} />
      </button>
    </div>
  );
}

export default function ReminderSettings() {
  const [prefs, setPrefs] = useState<Prefs | null>(null);
  const [support, setSupport] = useState<PushSupport>("unsupported");
  const [perm, setPerm] = useState<Perm>("none");
  const [subscribed, setSubscribed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const refreshDevice = useCallback(async () => {
    setSupport(pushSupport());
    setPerm(typeof Notification === "undefined" ? "none" : Notification.permission);
    setSubscribed(!!(await currentSubscription()));
  }, []);

  useEffect(() => {
    refreshDevice();
    fetch("/api/reminders", { cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject())).then(setPrefs).catch(() => setErr("Could not load your reminder settings."));
  }, [refreshDevice]);

  const save = async (next: Prefs) => {
    const before = prefs;
    setPrefs(next); setErr(""); setMsg("");
    try {
      const r = await fetch("/api/reminders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ morning: next.morning, evening: next.evening, timezone: deviceTimezone() }) });
      if (!r.ok) throw new Error();
      setPrefs({ ...next, timezone: deviceTimezone() });
    } catch { setPrefs(before); setErr("Could not save. Check your connection and try again."); }
  };

  const turnOnNotifications = async () => {
    setBusy(true); setErr(""); setMsg("");
    const res = await enablePush();
    await refreshDevice();
    if (res === "enabled") setMsg("Browser notifications are on for this device.");
    else if (res === "denied") setErr("Notifications are blocked for this site. You can allow them in your browser's site settings.");
    else if (res === "dismissed") setMsg("No problem. You'll still see reminders inside Quest MC.");
    else setErr("Could not turn on notifications on this device. You'll still see reminders inside Quest MC.");
    setBusy(false);
  };
  const turnOffNotifications = async () => { setBusy(true); await disablePush(); await refreshDevice(); setMsg("Browser notifications are off for this device."); setBusy(false); };

  const anyOn = !!prefs && (prefs.morning || prefs.evening);
  const preview = countdownText(prefs?.examDate ? Math.round((Date.parse(prefs.examDate) - Date.parse(new Date().toLocaleDateString("en-CA"))) / 86_400_000) : null);

  return (
    <section className="card mb-5 p-5 sm:p-6" aria-labelledby="reminders-h">
      <h2 id="reminders-h" className="flex items-center gap-2 text-lg font-semibold text-white"><Icon name="bell" size={20} />Study reminders</h2>
      <p className="mt-1 text-sm text-slate-400">Gentle and short: at most one note in the morning and one in the evening. They are on by default, and you can turn either off any time.</p>

      {!prefs && !err && <p className="mt-4 text-sm text-slate-400">Loading…</p>}
      {prefs && (
        <>
          <div className="mt-2 divide-y divide-white/10">
            <Switch on={prefs.morning} label="Morning reminder, 8:00 AM" note={preview ? `A motivating note with your countdown. ${preview}` : "A short motivating note to start your day."} onChange={(v) => save({ ...prefs, morning: v })} />
            <Switch on={prefs.evening} label="Evening reminder, 5:00 PM" note={`Only if you haven't visited or reached today's ${MIN_DAY_SECONDS / 60}-minute goal. Skipped if you have.`} onChange={(v) => save({ ...prefs, evening: v })} />
          </div>
          <p className="text-xs text-slate-500">Times follow your device's clock{prefs.timezone ? ` (${prefs.timezone.replace(/_/g, " ")})` : ""}.</p>

          <div className="mt-4 rounded-xl border border-white/10 p-4">
            <p className="font-medium text-white">Browser notifications</p>
            {support === "ok" && (
              <>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {subscribed ? "On for this device. Reminders arrive even when Quest MC is closed."
                    : perm === "denied" ? "Blocked in your browser settings for this site."
                    : "Get reminders even when Quest MC is closed. Your browser will ask for permission first."}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {subscribed
                    ? <button type="button" className="btn-ghost" disabled={busy} onClick={turnOffNotifications}>Turn off on this device</button>
                    : perm !== "denied" && <button type="button" className="btn-primary" disabled={busy} onClick={turnOnNotifications}>{busy ? "Working…" : "Turn on notifications"}</button>}
                </div>
                {anyOn && !subscribed && perm !== "denied" && <p className="mt-2 text-xs text-slate-500">Without notifications, your reminder appears here inside Quest MC when you open it.</p>}
              </>
            )}
            {support === "ios-needs-install" && <p className="mt-1 text-xs leading-relaxed text-slate-400">On iPhone and iPad, notifications work after you add Quest MC to your Home Screen (Share, then Add to Home Screen) and open it from there. Until then, reminders show inside the app.</p>}
            {support === "unsupported" && <p className="mt-1 text-xs leading-relaxed text-slate-400">This browser can't show notifications. Reminders will appear inside Quest MC instead.</p>}
            {support === "not-configured" && <p className="mt-1 text-xs leading-relaxed text-slate-400">Browser notifications aren't available yet. Reminders will appear inside Quest MC instead.</p>}
          </div>
        </>
      )}
      <div aria-live="polite">
        {msg && <p className="mt-3 text-sm text-slate-300">{msg}</p>}
        {err && <p role="alert" className="mt-3 text-sm text-rose-300">{err}</p>}
      </div>
    </section>
  );
}
