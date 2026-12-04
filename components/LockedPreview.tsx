"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { UnlockCard } from "@/components/GuestLock";
import { SUBJECT_LABEL, subjectFromPath } from "@/lib/access";
import { useAuthKnown } from "@/lib/guest";

const cap = (s: string) => decodeURIComponent(s).replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

/** A blurred stand-in for the real screen with the unlock card on top. No real content is loaded here. */
export default function LockedPreview() {
  const path = usePathname() || "/";
  const router = useRouter();
  const auth = useAuthKnown();
  useEffect(() => { if (auth === "member") router.replace(path === "/locked" ? "/" : path); }, [auth, path, router]);

  const subject = subjectFromPath(path);
  const label = path.startsWith("/test") ? "Test" : subject ? SUBJECT_LABEL[subject] : "Quest MC";
  const parts = path.split("/").filter(Boolean);
  const detail = subject && parts.length > 1 ? parts.slice(1).map(cap).join(" · ") : "";

  return (
    <main className="relative mx-auto max-w-3xl px-5 py-8 sm:py-12" style={{ minHeight: "70vh" }}>
      <div aria-hidden className="pointer-events-none select-none blur-[7px]">
        <p className="text-sm text-slate-400">{label}</p>
        <h1 className="mt-1 text-3xl font-semibold text-white">{detail || "Practice and revision"}</h1>
        <div className="mt-6 grid gap-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-5">
              <div className="h-4 rounded bg-white/25" style={{ width: `${70 - i * 6}%` }} />
              <div className="mt-3 h-3 w-full rounded bg-white/15" />
              <div className="mt-2 h-3 rounded bg-white/15" style={{ width: `${88 - i * 9}%` }} />
              <div className="mt-4 flex gap-2"><span className="h-8 w-24 rounded-xl bg-white/15" /><span className="h-8 w-24 rounded-xl bg-white/10" /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 flex items-start justify-center px-5 pt-16 sm:pt-24">
        <UnlockCard />
      </div>
    </main>
  );
}
