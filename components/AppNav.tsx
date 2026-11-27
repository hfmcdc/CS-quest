"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/Icon";
import Wordmark from "@/components/Wordmark";
import SoundToggle from "@/components/SoundToggle";
import MusicToggle from "@/components/MusicToggle";
import { FOCUS_TOGGLE_EVENT } from "@/components/FocusMode";
import { moodForPath, setMusicMood } from "@/lib/music";
import { subjectFromPath } from "@/lib/access";
import CardSpotlight from "@/components/physics/CardSpotlight";
import "@/app/physics.css"; // Physics styles (all selectors are namespaced, nothing here affects other subjects)

const TABS: { href: string; label: string; icon: IconName; theme: string }[] = [
  { href: "/", label: "Home", icon: "home", theme: "theme-cs" },
  { href: "/computer", label: "Computer", icon: "code", theme: "theme-cs" },
  { href: "/maths", label: "Maths", icon: "sigma", theme: "theme-maths" },
  { href: "/chemistry", label: "Chemistry", icon: "flask", theme: "theme-chem" },
  { href: "/physics", label: "Physics", icon: "atom", theme: "theme-phys" },
];

const GATE_PAGES = ["/premium", "/blocked"];
const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));
const toggleFocus = () => window.dispatchEvent(new Event(FOCUS_TOGGLE_EVENT));

/** Persistent app chrome, hidden as one piece by Focus mode (.app-chrome).
 *  Desktop: a sidebar. Phone: a slim top bar plus a thumb-reach tab bar. It lives in the root layout, so it never remounts while moving between subjects. */
export default function AppNav() {
  const path = usePathname() || "/";
  useEffect(() => { setMusicMood(moodForPath(path)); }, [path]); // each subject gets its own music
  const hidden = GATE_PAGES.includes(path); // the prank / code page and the blocked screen have no app chrome
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    if (hidden) return;
    fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).then((j) => setIsAdmin(j?.state === "admin")).catch(() => {});
  }, [hidden]);
  if (hidden) return null;

  const canFocus = subjectFromPath(path) !== null; // study screens only; the home, stats and admin pages have nothing to focus on
  const link = (on: boolean) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${on ? "bg-white/[0.08] text-white" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"}`;

  return (
    <div className="app-chrome">
      <CardSpotlight />

      {/* Desktop sidebar */}
      <aside className="side-bar hidden md:flex" aria-label="Main">
        <Link href="/" prefetch={false} aria-label="Quest MC home" className="mb-4 px-3 py-2 text-lg text-cyan-200"><Wordmark /></Link>
        <nav aria-label="Subjects" className="flex flex-col gap-1">
          {TABS.map((t) => {
            const on = isActive(path, t.href);
            return (
              <Link key={t.href} href={t.href} prefetch={false} aria-current={on ? "page" : undefined} className={`${t.theme} ${link(on)}`}>
                <Icon name={t.icon} size={18} className={on ? "text-[rgb(var(--ac))]" : ""} />{t.label}
              </Link>
            );
          })}
        </nav>
        <p className="mb-1 mt-5 px-3 text-xs text-slate-500">You</p>
        <Link href="/stats" prefetch={false} aria-current={path === "/stats" ? "page" : undefined} className={link(path === "/stats")}>
          <Icon name="flame" size={18} />My progress
        </Link>
        {isAdmin && (
          <Link href="/admin" prefetch={false} aria-current={path.startsWith("/admin") ? "page" : undefined} className={link(path.startsWith("/admin"))}>
            <Icon name="compass" size={18} />Admin
          </Link>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-4">
          {canFocus && (
            <button type="button" onClick={toggleFocus} className="btn-ghost w-full justify-start text-sm"><Icon name="target" size={16} />Focus mode</button>
          )}
          <div className="flex items-center gap-1 px-1"><MusicToggle /><SoundToggle /></div>
        </div>
      </aside>

      {/* Phone top bar */}
      <header className="nav-bar md:hidden">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <Link href="/" prefetch={false} aria-label="Quest MC home" className="text-lg text-cyan-200"><Wordmark /></Link>
          <div className="flex items-center">
            {isAdmin && <Link href="/admin" prefetch={false} className="btn-ghost mr-1 !min-h-9 !px-3 text-xs">Admin</Link>}
            {canFocus && (
              <button type="button" onClick={toggleFocus} aria-label="Start focus mode" className="mr-1 inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06]">
                <Icon name="target" size={20} />
              </button>
            )}
            <Link href="/stats" prefetch={false} aria-label="My stats" aria-current={path === "/stats" ? "page" : undefined}
              className={`mr-1 inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-white/[0.06] ${path === "/stats" ? "text-white" : "text-slate-400"}`}>
              <Icon name="flame" size={20} />
            </Link>
            <MusicToggle />
            <SoundToggle />
          </div>
        </div>
      </header>

      {/* Phone tab bar */}
      <nav aria-label="Subjects" className="tab-bar md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {TABS.map((t) => {
            const on = isActive(path, t.href);
            return (
              <Link key={t.href} href={t.href} prefetch={false} aria-current={on ? "page" : undefined}
                className={`${t.theme} flex min-h-[3.5rem] flex-col items-center justify-center gap-1 text-[11px] ${on ? "text-[rgb(var(--ac))]" : "text-slate-500"}`}>
                <Icon name={t.icon} size={22} />{t.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
