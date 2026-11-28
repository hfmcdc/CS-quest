"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { ADMIN_HANDLE, ADMIN_INSTAGRAM, INACTIVITY_DAYS } from "@/lib/access";
import { clearUserCache } from "@/lib/userCache";
import { createClient } from "@/lib/supabase/client";

export default function BlockedScreen() {
  const [reason, setReason] = useState<"admin" | "inactive" | null>(null);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).then((j) => setReason(j?.reason ?? null)).catch(() => {});
  }, []);

  const signOut = async () => { clearUserCache(); await createClient().auth.signOut(); window.location.assign("/premium"); };

  return (
    <main className="page-enter mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-16">
      <span className="tile mb-5 h-12 w-12"><Icon name="warn" size={24} /></span>
      <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Your access is paused</h1>
      <p className="mt-4 leading-relaxed text-slate-400">
        {reason === "inactive"
          ? `Access pauses automatically after ${INACTIVITY_DAYS} days with no study activity. Your streaks and history are safe.`
          : "The admin has paused your access. Your streaks and history are safe."}{" "}
        Message <strong className="font-semibold text-slate-200">@{ADMIN_HANDLE}</strong> to get it restored.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href={ADMIN_INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn-primary">Message @{ADMIN_HANDLE}</a>
        <button type="button" onClick={signOut} className="btn-ghost">Sign out</button>
      </div>
    </main>
  );
}
