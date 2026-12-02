"use client";

import { useEffect, useRef } from "react";

export interface GuardResult { action: "ok" | "ignored" | "terminated" | "restricted" | "expired" | "finished" | "not_found"; strike?: number; restrictedUntil?: string | null }

async function report(id: string, kind: "hidden" | "visible", hiddenMs: number): Promise<GuardResult> {
  const r = await fetch(`/api/tests/${id}/integrity`, {
    method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true, cache: "no-store",
    body: JSON.stringify({ kind, hiddenMs }),
  });
  if (!r.ok) throw new Error("report failed");
  return r.json();
}

/**
 * Visibility monitoring while a test is running. The browser only REPORTS ("the page was hidden", "the page is visible again");
 * the server stamps its own clock, ignores absences under the 3-second grace period, counts strikes and records the incident.
 * If the report cannot be delivered (offline), it is retried, and the server also checks the absence the next time the test is opened.
 */
export function useTabGuard(id: string, active: boolean, onResult: (r: GuardResult) => void) {
  const cb = useRef(onResult);
  cb.current = onResult;

  useEffect(() => {
    if (!active) return;
    let hiddenAt: number | null = null;

    const onChange = async () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        report(id, "hidden", 0).catch(() => { /* the visible report still carries the measured time */ });
        return;
      }
      if (hiddenAt === null) return;
      const ms = Date.now() - hiddenAt;
      hiddenAt = null;
      for (let attempt = 0; attempt < 4; attempt++) {
        try { cb.current(await report(id, "visible", ms)); return; }
        catch { await new Promise((res) => setTimeout(res, 800 * (attempt + 1))); }
      }
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [id, active]);
}
