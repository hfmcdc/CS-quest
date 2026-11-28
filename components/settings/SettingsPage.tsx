"use client";

import { useEffect, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";
import { PageHeader } from "@/components/ui";
import ReminderSettings from "@/components/settings/ReminderSettings";
import MusicToggle from "@/components/MusicToggle";
import SoundToggle from "@/components/SoundToggle";
import { musicVolume, setMusicVolume } from "@/lib/music";
import { playSound, setSoundVolume, soundVolume } from "@/lib/fx";
import { useTheme } from "@/lib/useTheme";
import { MIN_DAY_SECONDS, IDLE_MS, INACTIVITY_DAYS } from "@/lib/access";
import type { ThemePref } from "@/lib/theme";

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

  return (
    <main className="stagger mx-auto max-w-2xl px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader title="Settings" icon={<Icon name="settings" size={24} />} />

      <section className="card mb-4 p-4 sm:p-5" aria-labelledby="appearance-h">
        <h2 id="appearance-h" className="flex items-center gap-2 text-base font-semibold text-white"><Icon name="sun" size={18} />Theme</h2>
        <div role="radiogroup" aria-labelledby="appearance-h" className="mt-3 grid grid-cols-3 gap-1 rounded-xl border border-white/10 p-1">
          {OPTIONS.map((o) => {
            const on = ready && pref === o.id;
            return (
              <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => choose(o.id)}
                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-sm font-medium ${on ? "bg-[rgb(var(--ac))] text-[color:var(--on-ac)]" : "text-slate-300 hover:bg-white/5"}`}>
                <Icon name={o.icon} size={16} />{o.id === "system" ? "Auto" : o.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="card mb-4 p-4 sm:p-5" aria-labelledby="sound-h">
        <h2 id="sound-h" className="flex items-center gap-2 text-base font-semibold text-white"><Icon name="sound" size={18} />Sound</h2>
        <div className="mt-3 flex flex-col gap-2 text-sm text-slate-300">
          <span className="flex flex-row-reverse items-center justify-between gap-2"><MusicToggle />Background music</span>
          <span className="flex flex-row-reverse items-center justify-between gap-2"><SoundToggle />Sound effects</span>
        </div>
        <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
          <Volume label="Music volume" read={musicVolume} write={setMusicVolume} />
          <Volume label="Effects volume" read={soundVolume} write={setSoundVolume} onDone={() => playSound("tap")} />
        </div>
      </section>

      <ReminderSettings />

      <details className="card p-4 sm:p-5">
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
