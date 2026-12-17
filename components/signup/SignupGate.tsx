"use client";

import { useEffect, useState } from "react";
import Wordmark from "@/components/Wordmark";
import { createClient } from "@/lib/supabase/client";

/** The only gate: sign up / sign in with Google. No code needed. */
export default function SignupGate() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const auth = new URLSearchParams(window.location.search).get("auth");
    if (auth === "failed") setMsg("Google sign-in did not complete. Please try again.");
    if (auth === "setup") setMsg("You signed in, but your account could not be set up. Please contact the admin.");
  }, []);

  const signIn = async () => {
    setBusy(true); setMsg("");
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback` } });
    if (error) { setBusy(false); setMsg("Could not start Google sign-in. Try again."); }
  };

  return (
    <main className="page-enter mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-16">
      <p className="text-lg text-cyan-200"><Wordmark /></p>
      <h1 className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight text-white sm:text-5xl">Sign up to start learning.</h1>
      <p className="mt-4 text-lg leading-relaxed text-slate-400">Computer Science, Maths, Chemistry and Physics practice for CBSE Class XII. Free, and it takes one tap.</p>
      <div className="mt-8">
        <button type="button" onClick={signIn} disabled={busy} className="btn-primary w-full sm:w-auto">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M20.5 12.2H12M20.2 12.2A8.2 8.2 0 1 1 17.6 6.2" /></svg>
          {busy ? "Opening Google…" : "Continue with Google"}
        </button>
        <p className="mt-4 text-xs text-slate-500">By continuing you agree to our <a href="/terms" className="underline">Terms</a> and <a href="/privacy" className="underline">Privacy Policy</a>.</p>
        <p role="status" aria-live="polite" className={`mt-3 min-h-5 text-sm ${msg ? "text-rose-300" : ""}`}>{msg}</p>
      </div>
    </main>
  );
}
