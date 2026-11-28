"use client";

import { useEffect, useState } from "react";
import { clearUserCache } from "@/lib/userCache";
import { createClient } from "@/lib/supabase/client";

type Who = { email: string | null } | null;

/** Step 1: sign in with Google. Step 2: enter the one-time code. The code is checked and consumed on the server. */
export default function RedeemPanel() {
  const [who, setWho] = useState<Who | undefined>(undefined); // undefined = still checking
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => setWho(data.user ? { email: data.user.email ?? null } : null)).catch(() => setWho(null));
    if (new URLSearchParams(window.location.search).get("auth") === "failed") setMsg("Google sign-in did not complete. Please try again.");
  }, []);

  const signIn = async () => {
    setBusy(true); setMsg("");
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback` } });
    if (error) { setBusy(false); setMsg("Could not start Google sign-in. Try again."); }
  };

  const signOut = async () => { clearUserCache(); await createClient().auth.signOut(); setWho(null); setMsg(""); setCode(""); };

  const redeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true); setMsg("");
    try {
      const r = await fetch("/api/redeem", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { window.location.assign("/"); return; }
      setMsg(j.error ?? "Could not redeem that code.");
    } catch { setMsg("Network problem. Check your connection and try again."); }
    setBusy(false);
  };

  return (
    <section id="redeem" aria-labelledby="redeem-title" className="card p-6 sm:p-7">
      <h2 id="redeem-title" className="text-xl font-semibold text-white">Have an access code?</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-slate-400">Sign in with Google, then enter the code the admin gave you. Each code works once and expires 24 hours after it was made.</p>

      <div className="mt-5">
        {who === undefined && <p className="text-sm text-slate-500">Checking sign-in…</p>}

        {who === null && (
          <button type="button" onClick={signIn} disabled={busy} className="btn-primary">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M20.5 12.2H12M20.2 12.2A8.2 8.2 0 1 1 17.6 6.2" /></svg>
            {busy ? "Opening Google…" : "Sign in with Google"}
          </button>
        )}

        {who && (
          <form onSubmit={redeem} className="space-y-3">
            <p className="text-sm text-slate-400">Signed in as <span className="text-slate-200">{who.email}</span>. <button type="button" onClick={signOut} className="underline underline-offset-2 hover:text-white">Use a different account</button></p>
            <label htmlFor="code" className="sr-only">Access code</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="QM-XXXXX-XXXXX" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={24}
                className="mono min-h-[2.9rem] w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 tracking-widest text-white placeholder:text-slate-600 focus:border-[rgb(var(--ac)/.7)] focus:outline-none sm:max-w-xs" />
              <button type="submit" disabled={busy || !code.trim()} className="btn-primary">{busy ? "Checking…" : "Redeem code"}</button>
            </div>
          </form>
        )}

        <p role="status" aria-live="polite" className={`mt-3 min-h-5 text-sm ${msg ? "text-rose-300" : ""}`}>{msg}</p>
      </div>
    </section>
  );
}
