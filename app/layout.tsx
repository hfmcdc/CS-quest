import type { Metadata, Viewport } from "next";
import "./theme.css";
import "./globals.css";
import FirstVisitSplash from "@/components/FirstVisitSplash";
import AppPrefetcher from "@/components/AppPrefetcher";
import AppNav from "@/components/AppNav";
import ActivityTracker from "@/components/ActivityTracker";
import ResumeTracker from "@/components/ResumeTracker";
import FocusMode from "@/components/FocusMode";
import ReminderManager from "@/components/ReminderManager";
import { HALLOWEEN_ENABLED, HALLOWEEN_END_AT } from "@/lib/seasonal";
import { THEME_COLOR, THEME_SCRIPT } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Quest MC | CBSE Class XII Practice",
  description: "Choose Computer Science, Maths, Chemistry, Physics or Biology practice for CBSE Class XII.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Quest MC", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: THEME_COLOR.light }, { media: "(prefers-color-scheme: dark)", color: THEME_COLOR.dark }] };

/** Runs before first paint on every full page load (open or refresh), so the loading screen shows with no flash of the page behind it.
 *  Client-side navigation never reloads the layout, so moving between screens does not replay it. */
const SHOW_SPLASH = `document.documentElement.setAttribute("data-splash","1")`;

/** Focus mode starts automatically on a chapter screen. Set before first paint so the menus never flash on a direct visit. */
const FOCUS = `if(/^\\/(physics|chemistry|biology)\\/[^\\/]+/.test(location.pathname))document.documentElement.setAttribute("data-focus","on");if(/^\\/test\\/[^\\/]+/.test(location.pathname)){document.documentElement.setAttribute("data-focus","on");document.documentElement.setAttribute("data-testrun","on")}`;

/** Seasonal theme: apply before first paint, then remove it exactly at the India-time cutoff. */
const SEASON = HALLOWEEN_ENABLED
  ? `(function(){var d=document.documentElement,t=Date.parse("${HALLOWEEN_END_AT}"),n=Date.now();if(n<t){d.setAttribute("data-theme","halloween");window.setTimeout(function(){d.removeAttribute("data-theme")},t-n)}})()`
  : "";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + SHOW_SPLASH + ";" + FOCUS + ";" + SEASON }} />
      </head>
      <body>
        <FirstVisitSplash />
        <AppNav />
        <div className="app-main">{children}</div>
        <FocusMode />
        <AppPrefetcher />
        <ActivityTracker />
        <ResumeTracker />
        <ReminderManager />
      </body>
    </html>
  );
}
