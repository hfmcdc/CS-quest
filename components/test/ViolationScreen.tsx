"use client";

import Icon from "@/components/Icon";
import { ADMIN_HANDLE, ADMIN_INSTAGRAM } from "@/lib/access";
import { RESTRICTION_HOURS } from "@/lib/tests/config";

/** Shown after a confirmed tab switch. The attempt has already been ended and recorded by the server. */
export default function ViolationScreen({ strike, restrictedUntil }: { strike: number; restrictedUntil: string | null }) {
  const restricted = strike >= 2 && !!restrictedUntil;
  return (
    <main className="page-enter mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
      <span className="tile mb-5 h-14 w-14 !border-rose-400/40 !bg-rose-400/10 text-rose-300"><Icon name="warn" size={28} /></span>
      <p className="text-sm font-semibold uppercase tracking-[.18em] text-rose-300">{restricted ? "Second warning" : "Test ended"}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">You left the test screen</h1>
      <p className="mt-4 leading-relaxed text-slate-300">
        Switching tabs or apps during a test is <strong className="text-white">strictly prohibited</strong> and is treated as cheating. Your test has been ended
        and submitted with the answers you had given, and this incident has been recorded and sent to the admin.
      </p>
      {restricted ? (
        <p className="mt-4 rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 leading-relaxed text-rose-100">
          This is your second flagged test. Your account is restricted for {RESTRICTION_HOURS} hours, until <strong>{new Date(restrictedUntil!).toLocaleString()}</strong>.
        </p>
      ) : (
        <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 leading-relaxed text-amber-100">
          This is your <strong>first and only warning</strong>. If it happens in another test, your account will be restricted for {RESTRICTION_HOURS} hours.
        </p>
      )}
      <p className="mt-4 text-sm leading-relaxed text-slate-400">
        If this was an accident (a call, a notification or your phone's app switcher), tell the admin. Every flagged test is reviewed and can be cleared.
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href={ADMIN_INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn-primary">Appeal to @{ADMIN_HANDLE}</a>
        <button type="button" className="btn-ghost" onClick={() => window.location.assign("/")}>Continue</button>
      </div>
    </main>
  );
}
