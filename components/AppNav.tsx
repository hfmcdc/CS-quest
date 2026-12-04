"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/Icon";
import Logo from "@/components/Logo";
import Wordmark from "@/components/Wordmark";
import SoundToggle from "@/components/SoundToggle";
import MusicToggle from "@/components/MusicToggle";
import ProfileMenu from "@/components/ProfileMenu";
import NotificationBell from "@/components/NotificationBell";
import { useCached } from "@/lib/userCache";
import { useIsGuest } from "@/lib/guest";
import { FOCUS_TOGGLE_EVENT } from "@/components/FocusMode";
import { moodForPath, setMusicMood } from "@/lib/music";
import { subjectFromPath } from "@/lib/access";
import CardSpotlight from "@/components/physics/CardSpotlight";
import "@/app/physics.css"; // Physics styles (all selectors are namespaced, nothing here affects other subjects)

const TABS: { href: string; label: string; icon: IconName; match: (p: string) => boolean }[] = [
  { href: "/", label: "Home", icon: "home", match: (p) => p === "/" || p === "/test" || p.startsWith("/test/") },
  { href: "/learn", label: "Learn", icon: "book", match: (p) => p === "/learn" || subjectFromPath(p) !== null },
  { href: "/stats", label: "Progress", icon: "chart", match: (p) => p === "/stats" },
  { href: "/settings", label: "Settings", icon: "settings", match: (p) => p === "/settings" },
];

const GATE_PAGES = ["/signup", "/blocked"];
const toggleFocus = () => window.dispatchEvent(new Event(FOCUS_TOGGLE_EVENT));

/** Persistent app chrome, hidden as one piece by Focus mode (.app-chrome).
 *  Desktop: a navy sidebar. Phone: a slim top bar plus a four-tab bar. It lives in the root layout, so it never remounts while moving between screens. */
export default function AppNav() {
  const path = usePathname() || "/";
  useEffect(() => { setMusicMood(moodForPath(path)); }, [path]); // each subject gets its own music
  const hidden = GATE_PAGES.includes(path); // the prank / code page and the blocked screen have no app chrome
  const isAdmin = useCached<{ state?: string }>("me", "/api/me").data?.state === "admin";
  const guest = useIsGuest();
  if (hidden) return null;

  const canFocus = subjectFromPath(path) !== null; // study screens only
  return (
    <div className="app-chrome">
      <CardSpotlight />

      {/* Laptop: a slim icon rail that opens when the pointer moves onto it and folds back to icons when it leaves. */}
      <aside className="side-bar force-dark hidden md:flex" aria-label="Main">
        <Link href="/" prefetch={false} aria-label="Quest MC home" className="side-btn mb-3 !h-12">
          <span className="inline-flex shrink-0 rounded-[24%] ring-1 ring-white/15" style={{ lineHeight: 0, marginLeft: "-.1rem" }}><Logo size={38} /></span>
          <span className="side-label"><Wordmark className="text-lg text-white" /></span>
        </Link>
        <nav aria-label="Main menu" className="flex flex-col gap-1.5">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} prefetch={false} aria-label={t.label} aria-current={t.match(path) ? "page" : undefined} className="side-link">
              <Icon name={t.icon} size={22} /><span className="side-label">{t.label}</span>
            </Link>
          ))}
          {isAdmin && (
            <Link href="/admin" prefetch={false} aria-label="Admin" aria-current={path.startsWith("/admin") ? "page" : undefined} className="side-link">
              <Icon name="compass" size={22} /><span className="side-label">Admin</span>
            </Link>
          )}
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          {canFocus && !guest && <button type="button" onClick={toggleFocus} aria-label="Focus mode" className="side-btn"><Icon name="target" size={22} /><span className="side-label">Focus mode</span></button>}
          {!guest && <NotificationBell labelled />}
          <div className="side-icons"><MusicToggle /><SoundToggle /></div>
          {guest ? <Link href="/signup" prefetch={false} aria-label="Sign in" className="side-btn"><Icon name="user" size={22} /><span className="side-label">Sign in</span></Link> : <ProfileMenu placement="rail" />}
        </div>
      </aside>

      {/* Phone top bar */}
      <header className="nav-bar md:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <Link href="/" prefetch={false} aria-label="Quest MC home" className="text-cyan-200"><Wordmark className="text-lg" /></Link>
          <div className="flex items-center">
            {isAdmin && <Link href="/admin" prefetch={false} className="btn-ghost mr-1 !min-h-9 !px-3 text-xs">Admin</Link>}
            {!guest && <NotificationBell />}
            {canFocus && !guest && (
              <button type="button" onClick={toggleFocus} aria-label="Start focus mode" className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06]">
                <Icon name="target" size={20} />
              </button>
            )}
            {guest ? <Link href="/signup" prefetch={false} className="btn-primary !min-h-9 !px-4 text-sm">Sign in</Link> : <ProfileMenu />}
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
                {t.href === "/"
                  ? <span className={`inline-flex rounded-[24%] ring-1 ${on ? "ring-2 ring-[rgb(var(--ac))]" : "ring-white/15"}`} style={{ lineHeight: 0 }}><Logo size={26} /></span>
                  : <Icon name={t.icon} size={22} />}
                {t.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
