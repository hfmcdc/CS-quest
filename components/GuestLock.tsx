"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";
import { LOCK_EVENT, useIsGuest } from "@/lib/guest";

/** The card with the lock and the "Sign in to unlock" button. */
export function UnlockCard({ onClose, title = "Sign in to unlock" }: { onClose?: () => void; title?: string }) {
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="unlock-title" className="card w-full max-w-sm p-6 text-center shadow-xl">
      <span className="tile mx-auto mb-4 h-14 w-14 !rounded-2xl"><Icon name="target" size={26} /></span>
      <h2 id="unlock-title" className="text-xl font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">Create your free account to open tests, flashcards, MCQs and notes. It takes one tap with Google.</p>
      <Link href="/signup" prefetch={false} className="btn-primary mt-5 w-full justify-center">Sign in to unlock</Link>
      {onClose && <button type="button" onClick={onClose} className="mt-3 text-sm text-slate-400 hover:text-white">Not now</button>}
    </div>
  );
}

/** Mounted once in the layout. When a guest taps something locked, the page behind goes blurred and the unlock card appears. */
export default function GuestLockHost() {
  const guest = useIsGuest();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener(LOCK_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener(LOCK_EVENT, show); window.removeEventListener("keydown", onKey); };
  }, []);

  if (!guest || !open || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/45 p-4 backdrop-blur-md" onPointerDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
      <UnlockCard onClose={() => setOpen(false)} />
    </div>,
    document.body,
  );
}
