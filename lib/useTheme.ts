"use client";

import { useCallback, useEffect, useState } from "react";
import { THEME_EVENT, THEME_KEY, applyTheme, readPref, resolve, setPref, type ResolvedTheme, type ThemePref } from "@/lib/theme";

/** Current preference (light / dark / system), the theme actually showing, and setters. Stays in sync across tabs and with the device setting. */
export function useTheme() {
  const [pref, setPrefState] = useState<ThemePref>("system");
  const [mode, setMode] = useState<ResolvedTheme>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => { const p = readPref(); setPrefState(p); setMode(resolve(p)); setReady(true); };
    sync();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => { if (readPref() === "system") { applyTheme("system"); sync(); } };
    const onStorage = (e: StorageEvent) => { if (e.key === THEME_KEY || e.key === null) { applyTheme(readPref()); sync(); } };
    mq.addEventListener("change", onSystem);
    window.addEventListener(THEME_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => { mq.removeEventListener("change", onSystem); window.removeEventListener(THEME_EVENT, sync); window.removeEventListener("storage", onStorage); };
  }, []);

  const choose = useCallback((p: ThemePref) => setPref(p), []);
  const toggle = useCallback(() => setPref(resolve(readPref()) === "dark" ? "light" : "dark"), []);
  return { pref, mode, ready, choose, toggle };
}
