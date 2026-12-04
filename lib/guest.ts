"use client";

import { useEffect, useState } from "react";

/**
 * Guest = a visitor who is not signed in (or has not finished sign-up). Guests may look around the app,
 * but anything that opens learning content or a test is locked behind "Sign in to unlock".
 * The real protection is on the server (middleware.ts and the database); this file only decides what the screen shows.
 */
export type AuthKnown = "unknown" | "guest" | "member";

export const LOCK_EVENT = "qm:signin-lock";

let known: AuthKnown = "unknown";
let started = false;
const subs = new Set<(s: AuthKnown) => void>();

function set(next: AuthKnown) {
  if (next === known) return;
  known = next;
  subs.forEach((f) => f(next));
}

/** Looks once per page load. A saved sign-in cookie means "member" straight away; the server then confirms. */
function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  try { if (/(?:^|;\s*)sb-[^=]*-auth-token/.test(document.cookie)) set("member"); } catch { /* cookies blocked */ }
  fetch("/api/me", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => { if (j) set(j.state === "anonymous" || j.state === "pending" ? "guest" : "member"); })
    .catch(() => { started = false; });
}

export function useAuthKnown(): AuthKnown {
  const [s, setS] = useState<AuthKnown>("unknown");
  useEffect(() => {
    start();
    setS(known);
    subs.add(setS);
    return () => { subs.delete(setS); };
  }, []);
  return s;
}

export const useIsGuest = () => useAuthKnown() === "guest";

/** Shows the blurred "Sign in to unlock" cover over whatever the visitor is looking at. */
export function openSignInLock() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(LOCK_EVENT));
}

/** Runs the action for a signed-in student; for a guest it shows the unlock cover instead. */
export function guard(action: () => void) {
  start();
  if (known === "guest") openSignInLock();
  else action();
}

export const isGuestNow = () => known === "guest";
