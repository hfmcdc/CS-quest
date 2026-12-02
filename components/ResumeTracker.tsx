"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { RESUME_KEY, isResumable } from "@/lib/resume";

/** Renders nothing. Remembers the last study screen so Home's RESUME can return to it. */
export default function ResumeTracker() {
  const path = usePathname() || "/";
  useEffect(() => {
    if (!isResumable(path)) return;
    try { localStorage.setItem(RESUME_KEY, JSON.stringify({ path, at: Date.now() })); } catch { /* private mode: RESUME falls back to the last subject */ }
  }, [path]);
  return null;
}
