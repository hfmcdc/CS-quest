"use client";

import { useEffect, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";
import { PageHeader } from "@/components/ui";
import MusicToggle from "@/components/MusicToggle";
import SoundToggle from "@/components/SoundToggle";
import { createClient } from "@/lib/supabase/client";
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

export default function SettingsPage() {
  const { pref, ready, choose } = useTheme();
  const [me, setMe] = useState<{ name: string | null; email: string | null } | null>(null);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).then((j) => setMe({ name: j?.name ?? null, email: j?.email ?? null })).catch(() => {});
  }, []);

  const signOut = async () => { await createClient().auth.signOut(); window.location.assign("/premium"); };

  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader title="Settings" icon={<Icon name="settings" size={24} />}>Make Quest MC feel the way you like to study.</PageHeader>

      <section className="card mb-5 p-5 sm:p-6" aria-labelledby="appearance-h">
        <h2 id="appearance-h" className="text-lg font-semibold text-white">Appearance</h2>
        <p className="mt-1 text-sm text-slate-400">Your choice is remembered on this device.</p>
        <div role="radiogroup" aria-labelledby="appearance-h" className="mt-4 grid gap-3 sm:grid-cols-3">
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
        <div className="mt-3 flex flex-wrap gap-6 text-sm text-slate-300">
          <span className="flex items-center gap-2"><MusicToggle />Background music</span>
          <span className="flex items-center gap-2"><SoundToggle />Sound effects</span>
        </div>
      </section>

      <section className="card mb-5 p-5 sm:p-6" aria-labelledby="account-h">
        <h2 id="account-h" className="text-lg font-semibold text-white">Account</h2>
        <p className="mt-2 text-slate-300">{me?.name ?? "Student"}</p>
        <p className="text-sm text-slate-400">{me?.email ?? ""}</p>
        <button type="button" onClick={signOut} className="btn-ghost mt-4">Sign out</button>
      </section>

      <section className="card p-5 sm:p-6" aria-labelledby="rules-h">
        <h2 id="rules-h" className="text-lg font-semibold text-white">How study time and streaks work</h2>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-400">
          <li>Time counts only while you are actively working inside a subject. It pauses after {IDLE_MS / 1000} seconds without a tap, click or scroll, and when the tab is in the background.</li>
          <li>A day counts towards your streak with at least {MIN_DAY_SECONDS / 60} minutes of study (India time).</li>
          <li>Access pauses after {INACTIVITY_DAYS} days with no study. Your history is kept.</li>
        </ul>
      </section>
    </main>
  );
}
