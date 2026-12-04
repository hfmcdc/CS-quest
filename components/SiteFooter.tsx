"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/Logo";
import Wordmark from "@/components/Wordmark";

const GATE_PAGES = ["/signup", "/blocked"];

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  { title: "Quick links", links: [{ href: "/", label: "Home" }, { href: "/learn", label: "Learn" }, { href: "/test", label: "Tests" }, { href: "/stats", label: "Progress" }] },
  { title: "Subjects", links: [{ href: "/computer", label: "Computer Science" }, { href: "/maths", label: "Mathematics" }, { href: "/chemistry", label: "Chemistry" }, { href: "/physics", label: "Physics" }, { href: "/biology", label: "Biology" }] },
  { title: "Company", links: [{ href: "/terms", label: "Terms" }, { href: "/privacy", label: "Privacy" }, { href: "/settings", label: "Settings" }] },
];

/** Site footer shown on every page except the sign-up gate, the blocked screen and a running test. Focus mode hides it with the rest of the chrome. */
export default function SiteFooter() {
  const path = usePathname() || "/";
  if (GATE_PAGES.includes(path) || path.startsWith("/test/")) return null;
  return (
    <footer className="site-footer force-dark">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Link href="/" prefetch={false} aria-label="Quest MC home" className="inline-flex items-center gap-2.5">
            <span className="inline-flex rounded-[24%] ring-1 ring-white/15" style={{ lineHeight: 0 }}><Logo size={36} /></span>
            <Wordmark className="text-lg text-white" />
          </Link>
          <p className="mt-3 max-w-xs text-sm text-slate-400">Practice questions, flashcards and tests for CBSE Class XII.</p>
        </div>
        {COLUMNS.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-semibold text-white">{c.title}</h2>
            <ul className="mt-3 space-y-2">
              {c.links.map((l) => (
                <li key={l.href}><Link href={l.href} prefetch={false} className="text-sm text-slate-400 hover:text-white">{l.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10 px-6 py-4 text-center text-xs text-slate-500">Quest MC. Made for Class XII students.</div>
    </footer>
  );
}
