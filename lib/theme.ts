/** Light / Dark / System appearance. The choice is stored in this browser and applied before first paint (see THEME_SCRIPT). */
export type ThemePref = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_KEY = "qmc-theme";
export const THEME_EVENT = "qmc-theme-change";

/** Page background per theme, used for the browser's address-bar color. Keep in sync with app/theme.css. */
export const THEME_COLOR: Record<ResolvedTheme, string> = { light: "#f2f4f8", dark: "#0f1524" };

/** Inline script run before first paint, so the right theme shows immediately with no flash. Default is System. */
export const THEME_SCRIPT = `(function(){try{var p=localStorage.getItem("${THEME_KEY}");if(p!=="light"&&p!=="dark")p="system";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.setAttribute("data-mode",d?"dark":"light");r.style.colorScheme=d?"dark":"light";var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++){m[i].removeAttribute("media");m[i].setAttribute("content",d?"${THEME_COLOR.dark}":"${THEME_COLOR.light}")}}catch(e){}})()`;

export function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch { return "system"; }
}

export function resolve(pref: ThemePref): ResolvedTheme {
  if (pref === "system") return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return pref;
}

/** Applies a theme to the page right now. */
export function applyTheme(pref: ThemePref) {
  const mode = resolve(pref);
  const root = document.documentElement;
  root.setAttribute("data-mode", mode);
  root.style.colorScheme = mode;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.removeAttribute("media"); m.setAttribute("content", THEME_COLOR[mode]); });
}

/** Saves the student's choice and applies it. "system" follows the device setting from then on. */
export function setPref(pref: ThemePref) {
  try { if (pref === "system") localStorage.removeItem(THEME_KEY); else localStorage.setItem(THEME_KEY, pref); } catch { /* storage blocked: still applies for this visit */ }
  applyTheme(pref);
  window.dispatchEvent(new Event(THEME_EVENT));
}
