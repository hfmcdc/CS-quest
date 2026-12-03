"use client";

import { useCallback, useEffect, useState } from "react";
import { TEST_SUBJECT_LABEL } from "@/lib/tests/config";
import type { StudySubject } from "@/lib/access";
import { setUserStatus } from "@/components/admin/common";

interface Incident {
  testId: string; userId: string; email: string; name: string | null;
  subject: StudySubject; chapter: string; chapterTitle: string; format: "exam" | "mcq";
  switches: number; status: "in_progress" | "submitted" | "expired" | "terminated";
  integrity: string; review: "none" | "pending" | "valid" | "invalidated"; note: string | null; reviewedAt: string | null;
  startedAt: string; submittedAt: string | null; score: number | null; maxScore: number;
  incidents: { at: string; no: number; hiddenMs: number; kind: string }[];
  strikes: number; restrictedUntil: string | null; accountStatus: string;
}

const STATUS_LABEL: Record<Incident["status"], string> = { in_progress: "In progress", submitted: "Submitted", expired: "Time expired", terminated: "Ended (tab switch)" };
const REVIEW_STYLE: Record<Incident["review"], string> = {
  none: "border-white/15 text-slate-400", pending: "border-amber-400/40 bg-amber-400/10 text-amber-300",
  valid: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300", invalidated: "border-rose-400/30 bg-rose-400/10 text-rose-300",
};
const REVIEW_LABEL: Record<Incident["review"], string> = { none: "Not flagged", pending: "Needs review", valid: "Cleared", invalidated: "Invalidated" };
const fmtAbsence = (ms: number) => (ms < 60_000 ? `${Math.round(ms / 1000)}s away` : `${Math.round(ms / 60_000)} min away`);

async function post(url: string, body: object): Promise<string | null> {
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return r.ok ? null : (await r.json().catch(() => ({}))).error ?? "Could not save.";
  } catch { return "Network problem. Try again."; }
}

/** Test-integrity monitoring: every attempt in which the student left the test screen, with the admin's review controls. */
export default function IntegrityPanel() {
  const [rows, setRows] = useState<Incident[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [busy, setBusy] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/tests", { cache: "no-store" });
      if (!r.ok) throw new Error();
      setRows((await r.json()).incidents); setError("");
    } catch { setError("Could not load test incidents. Refresh to try again."); }
  }, []);
  useEffect(() => { load(); const t = setInterval(load, 60_000); return () => clearInterval(t); }, [load]);

  const act = async (key: string, run: () => Promise<string | null>) => {
    setBusy(key);
    const err = await run();
    if (err) setError(err); else { setError(""); await load(); }
    setBusy(null);
  };
  const review = (i: Incident, decision: "valid" | "invalidated") =>
    act(i.testId + decision, () => post(`/api/admin/tests/${i.testId}/review`, { decision, note: notes[i.testId] ?? "" }));

  const shown = (rows ?? []).filter((r) => (filter === "all" ? true : r.review === "pending"));
  const pendingCount = (rows ?? []).filter((r) => r.review === "pending").length;

  return (
    <section className="card p-4 sm:p-5" aria-labelledby="integ-title">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="integ-title" className="text-lg font-semibold text-white">Test integrity {rows && <span className="text-slate-500">({pendingCount} to review)</span>}</h2>
          <p className="text-sm text-slate-400">Attempts where the student left the test screen. Nothing here bans anyone permanently: you decide.</p>
        </div>
        <div className="flex gap-2">
          <div role="group" aria-label="Filter" className="grid grid-cols-2 gap-1 rounded-lg border border-white/10 p-1 text-sm">
            {(["pending", "all"] as const).map((f) => (
              <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`min-h-9 rounded-md px-3 ${filter === f ? "bg-[rgb(var(--ac))] text-[color:var(--on-ac)]" : "text-slate-300"}`}>{f === "pending" ? "To review" : "All"}</button>
            ))}
          </div>
          <button type="button" onClick={load} className="btn-ghost !min-h-9">Refresh</button>
        </div>
      </div>

      {error && <p role="alert" className="mb-3 text-sm text-rose-300">{error}</p>}
      {!rows && !error && <p className="text-slate-400">Loading…</p>}
      {rows && shown.length === 0 && <p className="text-slate-400">{filter === "pending" ? "Nothing waiting for review." : "No tab-switch incidents recorded yet."}</p>}

      <ul className="space-y-3">
        {shown.map((i) => {
          const restricted = !!i.restrictedUntil;
          return (
            <li key={i.testId} className="rounded-xl border border-white/10 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-white">{i.name ?? i.email}</p>
                  {i.name && <p className="truncate text-xs text-slate-500">{i.email}</p>}
                </div>
                <span className={`chip whitespace-nowrap ${REVIEW_STYLE[i.review]}`}>{REVIEW_LABEL[i.review]}</span>
              </div>

              <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-slate-500">Subject and chapter</dt><dd className="text-slate-200">{TEST_SUBJECT_LABEL[i.subject]} · {i.chapterTitle}</dd></div>
                <div><dt className="text-xs text-slate-500">Test ID</dt><dd className="break-all font-mono text-xs text-slate-300">{i.testId}</dd></div>
                <div><dt className="text-xs text-slate-500">Tab switches</dt><dd className="text-slate-200">{i.switches} in this test · strike {i.strikes} for this student</dd></div>
                <div><dt className="text-xs text-slate-500">Test status</dt><dd className="text-slate-200">{STATUS_LABEL[i.status]}{i.score !== null ? ` · ${i.score}/${i.maxScore}` : ""}</dd></div>
                <div className="sm:col-span-2"><dt className="text-xs text-slate-500">Incident timestamps</dt>
                  <dd className="text-slate-200"><ul className="space-y-0.5">{i.incidents.map((e) => <li key={e.no}>#{e.no} · {new Date(e.at).toLocaleString()} · {fmtAbsence(e.hiddenMs)}{e.kind === "left_and_returned" ? " (reopened the test)" : ""}</li>)}</ul></dd></div>
              </dl>

              {(restricted || i.accountStatus === "blocked") && (
                <p className="mt-3 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
                  {i.accountStatus === "blocked" ? "Account is blocked." : `Account restricted until ${new Date(i.restrictedUntil!).toLocaleString()}.`}
                </p>
              )}
              {i.reviewedAt && <p className="mt-2 text-xs text-slate-500">Reviewed {new Date(i.reviewedAt).toLocaleString()}{i.note ? ` · “${i.note}”` : ""}</p>}

              <label className="mt-3 block text-xs text-slate-400">Note (optional, kept with the decision)
                <input value={notes[i.testId] ?? ""} maxLength={500} onChange={(e) => setNotes((n) => ({ ...n, [i.testId]: e.target.value }))} placeholder="e.g. Student says a phone call came in"
                  className="mt-1 min-h-10 w-full rounded-lg border border-white/15 bg-transparent px-3 text-sm text-white" />
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-ghost !min-h-10 text-sm" disabled={busy !== null} onClick={() => review(i, "valid")}>Mark valid{restricted ? " and lift" : ""}</button>
                <button type="button" className="btn-ghost !min-h-10 text-sm" disabled={busy !== null} onClick={() => review(i, "invalidated")}>Invalidate attempt</button>
                {restricted
                  ? <button type="button" className="btn-ghost !min-h-10 text-sm" disabled={busy !== null} onClick={() => act(i.userId + "lift", () => post(`/api/admin/users/${i.userId}/restriction`, { hours: 0 }))}>Lift restriction</button>
                  : <button type="button" className="btn-ghost !min-h-10 text-sm" disabled={busy !== null} onClick={() => act(i.userId + "res", () => post(`/api/admin/users/${i.userId}/restriction`, { hours: 24 }))}>Restrict 24h</button>}
                {i.accountStatus !== "blocked" && (
                  <button type="button" className="btn-ghost !min-h-10 text-sm text-rose-300" disabled={busy !== null}
                    onClick={() => { if (window.confirm(`Block ${i.name ?? i.email}? They lose access until you restore them.`)) act(i.userId + "block", () => setUserStatus(i.userId, "block")); }}>Block account</button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
