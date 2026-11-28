"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/Icon";
import Logo from "@/components/Logo";
import Wordmark from "@/components/Wordmark";
import SoundToggle from "@/components/SoundToggle";
import MusicToggle from "@/components/MusicToggle";
import ThemeToggle from "@/components/ThemeToggle";
import ProfileMenu from "@/components/ProfileMenu";
import NotificationBell from "@/components/NotificationBell";
import { useCached } from "@/lib/userCache";
import DailyQuote from "@/components/DailyQuote";
import { FOCUS_TOGGLE_EVENT } from "@/components/FocusMode";
import { moodForPath, setMusicMood } from "@/lib/music";
import { subjectFromPath } from "@/lib/access";
import CardSpotlight from "@/components/physics/CardSpotlight";
import "@/app/physics.css"; // Physics styles (all selectors are namespaced, nothing here affects other subjects)

const TABS: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { href: "/", label: "Home", icon: "home", match: (p) => p === "/" },
  { href: "/learn", label: "Learn", icon: "book", match: (p) => p === "/learn" || subjectFromPath(p) !== null },
  { href: "/stats", label: "Progress", icon: "chart", match: (p) => p === "/stats" },
  { href: "/settings", label: "Settings", icon: "settings", match: (p) => p === "/settings" },
];

const GATE_PAGES = ["/signup", "/blocked"];
const toggleFocus = () => window.dispatchEvent(new Event(FOCUS_TOGGLE_EVENT));

/** The logo exactly as designed. The ring only separates its dark tile from a dark sidebar; the logo itself is untouched. */
function Brand({ size }: { size: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="inline-flex rounded-[24%] shadow-sm ring-1 ring-white/15" style={{ lineHeight: 0 }}><Logo size={size} /></span>
      <Wordmark className="text-lg" />
    </span>
  );
}

/** Persistent app chrome, hidden as one piece by Focus mode (.app-chrome).
 *  Desktop: a navy sidebar. Phone: a slim top bar plus a four-tab bar. It lives in the root layout, so it never remounts while moving between screens. */
export default function AppNav() {
  const path = usePathname() || "/";
  useEffect(() => { setMusicMood(moodForPath(path)); }, [path]); // each subject gets its own music
  const hidden = GATE_PAGES.includes(path); // the prank / code page and the blocked screen have no app chrome
  const isAdmin = useCached<{ state?: string }>("me", "/api/me").data?.state === "admin";
  if (hidden) return null;

  const canFocus = subjectFromPath(path) !== null; // study screens only
  return (
    <div className="app-chrome">
      <CardSpotlight />

      {/* Desktop sidebar: always navy, so it carries the force-dark palette in either theme */}
      <aside className="side-bar force-dark hidden md:flex" aria-label="Main">
        <Link href="/" prefetch={false} aria-label="Quest MC home" className="mb-5 px-2 py-1 text-white"><Brand size={36} /></Link>
        <nav aria-label="Main menu" className="flex flex-col gap-1">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} prefetch={false} aria-current={t.match(path) ? "page" : undefined} className="side-link">
              <Icon name={t.icon} size={19} />{t.label}
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" prefetch={false} aria-current={path.startsWith("/admin") ? "page" : undefined} className="side-link">
              <Icon name="compass" size={19} />Admin
            </Link>
          )}
        </nav>
        <div className="side-quote mt-auto"><Icon name="spark" size={20} className="mx-auto mb-1.5 text-amber-300" /><DailyQuote /></div>
        <div className="mt-3 flex flex-col gap-2">
          {canFocus && <button type="button" onClick={toggleFocus} className="side-btn"><Icon name="target" size={18} />Focus mode</button>}
          <NotificationBell labelled />
          <ThemeToggle labelled />
          <div className="flex items-center gap-1 px-1"><MusicToggle /><SoundToggle /></div>
        </div>
      </aside>

      {/* Phone top bar */}
      <header className="nav-bar md:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <Link href="/" prefetch={false} aria-label="Quest MC home" className="text-cyan-200"><Brand size={30} /></Link>
          <div className="flex items-center">
            {isAdmin && <Link href="/admin" prefetch={false} className="btn-ghost mr-1 !min-h-9 !px-3 text-xs">Admin</Link>}
            <NotificationBell />
            {canFocus && (
              <button type="button" onClick={toggleFocus} aria-label="Start focus mode" className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06]">
                <Icon name="target" size={20} />
              </button>
            )}
            <ProfileMenu />
          </div>
        </div>
      </header>

      {/* Phone tab bar */}
      <nav aria-label="Main menu" className="tab-bar md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {TABS.map((t) => {
            const on = t.match(path);
            return (
              <Link key={t.href} href={t.href} prefetch={false} aria-current={on ? "page" : undefined}
                className={`flex min-h-[3.5rem] flex-col items-center justify-center gap-1 text-[11px] ${on ? "font-semibold text-[rgb(var(--ac))]" : "text-slate-500"}`}>
                <Icon name={t.icon} size={22} />{t.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
