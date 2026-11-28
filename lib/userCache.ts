"use client";

import { useEffect, useState } from "react";

/**
 * Stale-while-revalidate cache for the signed-in student's data (profile, stats, progress).
 * The saved copy shows instantly on open or reload, then a fresh copy is fetched and saved again,
 * so screens never wait on the network. Stored in localStorage; wiped on sign out.
 */
const PREFIX = "qmc:cache:";
const inflight = new Map<string, Promise<unknown>>();

export function readCache<T>(key: string): T | null {
  try { const raw = localStorage.getItem(PREFIX + key); return raw ? (JSON.parse(raw) as T) : null; } catch { return null; }
}
export function writeCache(key: string, value: unknown) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
}
export function clearUserCache() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX) || k === "qmc:avatar").forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }
}

/** Fetch once at a time per key (several components can ask for /api/me together). */
export function refresh<T>(key: string, url: string): Promise<T | null> {
  const running = inflight.get(key) as Promise<T | null> | undefined;
  if (running) return running;
  const p = fetch(url, { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => { if (j) writeCache(key, j); return j as T | null; })
    .catch(() => null)
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

/** Returns the cached copy straight away (after mount), then the fresh one. `loading` is true only when there is nothing to show yet. */
export function useCached<T>(key: string, url: string): { data: T | null; loading: boolean; failed: boolean } {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    const cached = readCache<T>(key);
    if (cached) { setData(cached); setLoading(false); }
    refresh<T>(key, url).then((fresh) => {
      if (!live) return;
      if (fresh) { setData(fresh); setFailed(false); } else if (!cached) setFailed(true);
      setLoading(false);
    });
    return () => { live = false; };
  }, [key, url]);
  return { data, loading, failed };
}
