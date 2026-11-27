"use client";

import Icon from "@/components/Icon";
import { useTheme } from "@/lib/useTheme";

/** One-tap switch between Light and Dark. "System default" is chosen in Settings. */
export default function ThemeToggle({ labelled = false, className = "" }: { labelled?: boolean; className?: string }) {
  const { mode, ready, toggle } = useTheme();
  const next = mode === "dark" ? "light" : "dark";
  const icon = <Icon name={mode === "dark" ? "sun" : "moon"} size={20} />;
  if (labelled) {
    return (
      <button type="button" onClick={toggle} className={`side-btn ${className}`}>
        {ready ? icon : <span className="h-5 w-5" />}{ready ? (mode === "dark" ? "Light theme" : "Dark theme") : "Theme"}
      </button>
    );
  }
  return (
    <button type="button" onClick={toggle} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06] hover:text-white ${className}`}>
      {ready ? icon : <span className="h-5 w-5" />}
    </button>
  );
}
