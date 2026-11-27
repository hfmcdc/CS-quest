"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/Icon";
import Wordmark from "@/components/Wordmark";
import SoundToggle from "@/components/SoundToggle";
import MusicToggle from "@/components/MusicToggle";
import { moodForPath, setMusicMood } from "@/lib/music";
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

/** Persistent app chrome: slim top bar (logo + subject tabs on desktop) and a thumb-reach tab bar on phones.
 *  It lives in the root layout, so it never remounts while moving between subjects; <Link> prefetches each tab. */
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
  return (
    <>
      <CardSpotlight />
      <header className="nav-bar">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
          <Link href="/" prefetch={false} aria-label="Quest MC home" className="text-lg text-cyan-200"><Wordmark /></Link>
          <nav aria-label="Subjects" className="hidden items-center gap-1 md:flex">
            {TABS.slice(1).map((t) => {
              const on = isActive(path, t.href);
              return (
                <Link key={t.href} href={t.href} prefetch={false} aria-current={on ? "page" : undefined}
                  className={`${t.theme} flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm ${on ? "bg-white/[0.08] text-white" : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"}`}>
                  <Icon name={t.icon} size={17} className={on ? "text-[rgb(var(--ac))]" : ""} />{t.label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center">
            {isAdmin && <Link href="/admin" prefetch={false} className="btn-ghost mr-1 !min-h-9 !px-3 text-xs">Admin</Link>}
            <Link href="/stats" prefetch={false} aria-label="My stats" aria-current={path === "/stats" ? "page" : undefined}
              className={`mr-1 inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-white/[0.06] ${path === "/stats" ? "text-white" : "text-slate-400"}`}>
              <Icon name="flame" size={20} />
            </Link>
            <MusicToggle />
            <SoundToggle />
          </div>
        </div>
      </header>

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
    </>
  );
}
