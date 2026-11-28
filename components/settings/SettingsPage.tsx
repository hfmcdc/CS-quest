"use client";

import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";
import { PageHeader } from "@/components/ui";
import ReminderSettings from "@/components/settings/ReminderSettings";
import MusicToggle from "@/components/MusicToggle";
import SoundToggle from "@/components/SoundToggle";
import { createClient } from "@/lib/supabase/client";
import { useCached, clearUserCache } from "@/lib/userCache";
import { customAvatar, fileToAvatar, setCustomAvatar, useAvatar } from "@/lib/avatar";
import { musicVolume, setMusicVolume } from "@/lib/music";
import { playSound, setSoundVolume, soundVolume } from "@/lib/fx";
import { useTheme } from "@/lib/useTheme";
import { MIN_DAY_SECONDS, IDLE_MS, INACTIVITY_DAYS } from "@/lib/access";
import type { ThemePref } from "@/lib/theme";

/** Fixed miniature of each palette, so the preview shows the real colors whichever theme is active right now. */
interface Palette { bg: string; card: string; line: string; ink: string; mute: string; ac: string; side: string }
const PREVIEW: Record<"light" | "dark", Palette> = {
  light: { bg: "#f2f4f8", card: "#fbfcfe", line: "#dde1ea", ink: "#172033", mute: "#5a6580", ac: "#2457d6", side: "#162340" },
  dark: { bg: "#0f1524", card: "#171f33", line: "#2a3350", ink: "#e6eaf4", mute: "#8f9ab5", ac: "#6a9bf3", side: "#0b1222" },
};

function Mini({ p }: { p: Palette }) {
  return (
    <span aria-hidden="true" className="flex h-20 w-full overflow-hidden rounded-lg" style={{ background: p.bg, border: `1px solid ${p.line}` }}>
      <span className="w-1/4" style={{ background: p.side }} />
      <span className="flex flex-1 flex-col gap-1.5 p-2">
        <span className="h-2 w-2/3 rounded" style={{ background: p.ink }} />
        <span className="h-1.5 w-1/2 rounded" style={{ background: p.mute }} />
        <span className="mt-auto flex gap-1.5">
          <span className="h-6 flex-1 rounded" style={{ background: p.card, border: `1px solid ${p.line}` }} />
          <span className="h-6 w-1/3 rounded" style={{ background: p.ac }} />
        </span>
      </span>
    </span>
  );
}

const OPTIONS: { id: ThemePref; label: string; note: string; icon: IconName }[] = [
  { id: "light", label: "Light", note: "Soft, bright and easy to read in daylight.", icon: "sun" },
  { id: "dark", label: "Dark", note: "Easy on the eyes in the evening.", icon: "moon" },
  { id: "system", label: "System default", note: "Match this device automatically.", icon: "monitor" },
];

/** A volume slider. Remembers its value; `onDone` fires when the thumb is released (used to play a sample). */
function Volume({ label, read, write, onDone }: { label: string; read: () => number; write: (v: number) => void; onDone?: () => void }) {
  const [v, setV] = useState(100);
  useEffect(() => { setV(Math.round(read() * 100)); }, [read]);
  return (
    <label className="flex items-center gap-3 text-sm text-slate-300">
      <Icon name={v === 0 ? "mute" : "sound"} size={18} className="shrink-0 text-slate-400" />
      <span className="w-32 shrink-0">{label}</span>
      <input type="range" min={0} max={100} step={1} value={v} aria-label={label}
        onChange={(e) => { const n = Number(e.target.value); setV(n); write(n / 100); }}
        onPointerUp={onDone} onKeyUp={onDone}
        className="h-2 min-w-0 flex-1 cursor-pointer accent-[rgb(var(--ac))]" />
      <span className="w-10 shrink-0 text-right tabular-nums text-slate-400">{v}%</span>
    </label>
  );
}

export default function SettingsPage() {
  const { pref, ready, choose } = useTheme();
  const me = useCached<{ name: string | null; email: string | null; avatar?: string | null }>("me", "/api/me").data;
  const photo = useAvatar(me?.avatar);
  const [picked, setPicked] = useState(false);
  const [picErr, setPicErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => { setPicked(customAvatar() !== null); }, [photo]);
  const initial = (me?.name ?? me?.email ?? "S").trim().charAt(0).toUpperCase();

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setPicErr("");
    try { setCustomAvatar(await fileToAvatar(f)); } catch (e) { setPicErr(e instanceof Error ? e.message : "Could not use this image."); }
    if (fileRef.current) fileRef.current.value = "";
  };
  const signOut = async () => { clearUserCache(); await createClient().auth.signOut(); window.location.assign("/signup"); };

  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader title="Settings" icon={<Icon name="settings" size={24} />}>Make Quest MC feel the way you like to study.</PageHeader>

      <section className="card mb-5 p-5 sm:p-6" aria-labelledby="appearance-h">
        <h2 id="appearance-h" className="text-lg font-semibold text-white">Appearance</h2>
        <p className="mt-1 hidden text-sm text-slate-400 md:block">Your choice is remembered on this device.</p>
        <div role="radiogroup" aria-label="Theme" className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-white/10 p-1 md:hidden">
          {OPTIONS.map((o) => {
            const on = ready && pref === o.id;
            return (
              <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => choose(o.id)}
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-sm font-medium ${on ? "bg-[rgb(var(--ac))] text-[color:var(--on-ac)]" : "text-slate-300"}`}>
                <Icon name={o.icon} size={16} />{o.id === "system" ? "Auto" : o.label}
              </button>
            );
          })}
        </div>
        <div role="radiogroup" aria-labelledby="appearance-h" className="mt-4 hidden gap-3 md:grid md:grid-cols-3">
          {OPTIONS.map((o) => {
            const on = ready && pref === o.id;
            return (
              <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => choose(o.id)}
                className={`flex flex-col gap-3 rounded-xl border p-3 text-left ${on ? "border-[rgb(var(--ac))] bg-[rgb(var(--ac)/.08)]" : "border-white/10 hover:border-white/25"}`}>
                {o.id === "system" ? (
                  <span aria-hidden="true" className="flex h-20 w-full overflow-hidden rounded-lg border border-white/10">
                    <span className="w-1/2" style={{ background: PREVIEW.light.bg }}><span className="block h-full w-full" style={{ background: `linear-gradient(90deg, ${PREVIEW.light.side} 0 25%, transparent 25%)` }} /></span>
                    <span className="w-1/2" style={{ background: PREVIEW.dark.bg }} />
                  </span>
                ) : <Mini p={PREVIEW[o.id]} />}
                <span className="flex items-center gap-2 font-medium text-white"><Icon name={o.icon} size={18} />{o.label}{on && <Icon name="check" size={16} className="ml-auto text-[rgb(var(--ac))]" />}</span>
                <span className="-mt-1 text-xs leading-relaxed text-slate-400">{o.note}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="card mb-5 p-5 sm:p-6" aria-labelledby="sound-h">
        <h2 id="sound-h" className="text-lg font-semibold text-white">Sound</h2>
        <div className="mt-3 flex flex-col gap-2 text-sm text-slate-300 md:flex-row md:flex-wrap md:gap-6">
          <span className="flex flex-row-reverse items-center justify-between gap-2 md:flex-row md:justify-start"><MusicToggle />Background music</span>
          <span className="flex flex-row-reverse items-center justify-between gap-2 md:flex-row md:justify-start"><SoundToggle />Sound effects</span>
        </div>
        <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
          <Volume label="Music volume" read={musicVolume} write={setMusicVolume} />
          <Volume label="Effects volume" read={soundVolume} write={setSoundVolume} onDone={() => playSound("tap")} />
        </div>
      </section>

      <ReminderSettings />

      <section className="card mb-5 hidden p-5 sm:p-6 md:block" aria-labelledby="account-h">
        <h2 id="account-h" className="text-lg font-semibold text-white">Account</h2>
        <div className="mt-4 flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[rgb(var(--ac))] text-2xl font-semibold text-[color:var(--on-ac)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photo ? <img src={photo} alt="Your profile picture" referrerPolicy="no-referrer" className="h-full w-full object-cover" /> : initial}
          </span>
          <span className="min-w-0">
            <p className="truncate text-slate-200">{me?.name ?? "Student"}</p>
            <p className="truncate text-sm text-slate-400">{me?.email ?? ""}</p>
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost">Change photo</button>
          {picked && <button type="button" onClick={() => setCustomAvatar(null)} className="btn-ghost">Use Google photo</button>}
        </div>
        {picErr && <p role="alert" className="mt-2 text-sm text-rose-300">{picErr}</p>}
        <p className="mt-2 text-xs text-slate-500">Your Google account photo is used by default. A photo you choose is saved on this device only.</p>
        <button type="button" onClick={signOut} className="btn-ghost mt-5">Sign out</button>
      </section>

      <section className="card hidden p-5 sm:p-6 md:block" aria-labelledby="rules-h">
        <h2 id="rules-h" className="text-lg font-semibold text-white">How study time and streaks work</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-400">
          <li>Time counts only while you are actively working inside a subject. It pauses after {IDLE_MS / 1000} seconds without a tap, click or scroll, and when the tab is in the background.</li>
          <li>A day counts towards your streak with at least {MIN_DAY_SECONDS / 60} minutes of study (India time).</li>
          <li>Access pauses after {INACTIVITY_DAYS} days with no study. Your history is kept.</li>
        </ul>
      </section>
      <details className="card p-4 md:hidden">
        <summary className="cursor-pointer text-sm font-medium text-slate-200">How study time and streaks work</summary>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-400">
          <li>Time counts only while you are actively working inside a subject. It pauses after {IDLE_MS / 1000} seconds without a tap, click or scroll, and when the tab is in the background.</li>
          <li>A day counts towards your streak with at least {MIN_DAY_SECONDS / 60} minutes of study (India time).</li>
          <li>Access pauses after {INACTIVITY_DAYS} days with no study. Your history is kept.</li>
        </ul>
      </details>
    </main>
  );
}
