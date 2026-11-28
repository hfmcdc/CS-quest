"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui";
import Icon from "@/components/Icon";
import { StatusChip, setUserStatus } from "@/components/admin/common";
import { fmtDuration, timeAgo } from "@/lib/format";

interface UserRow {
  id: string; email: string; name: string | null; status: string; reason: string | null; isAdmin: boolean;
  lastActiveAt: string | null; redeemedAt: string | null; totalSeconds: number; todaySeconds: number; weekSeconds: number;
  currentStreak: number; longestStreak: number;
}

function ExamDateCard() {
  const [date, setDate] = useState("");
  const [saved, setSaved] = useState<string | null | undefined>(undefined);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { setSaved(j.examDate); setDate(j.examDate ?? ""); }).catch(() => setMsg("Could not load the exam date."));
  }, []);
  const put = async (examDate: string | null) => {
    setMsg("");
    const r = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ examDate }) });
    if (!r.ok) { setMsg("Could not save. Enter a valid date."); return; }
    setSaved(examDate); setDate(examDate ?? ""); setMsg(examDate ? "Saved. Morning reminders now show the countdown." : "Cleared. Morning reminders will skip the countdown.");
  };
  return (
    <section className="card mb-6 p-6" aria-labelledby="exam-title">
      <h2 id="exam-title" className="text-lg font-semibold text-white">CBSE Class 12 Board Exam date</h2>
      <p className="mt-1 text-sm text-slate-400">Used for the countdown in the 8:00 AM reminder. Enter the first exam date only once CBSE has confirmed it. Leave it empty and the countdown is left out.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Exam date" className="rounded-lg border border-white/15 bg-transparent px-3 py-2 text-white" />
        <button type="button" className="btn-primary" disabled={!date || date === saved} onClick={() => put(date)}>Save</button>
        {saved && <button type="button" className="btn-ghost" onClick={() => put(null)}>Clear</button>}
      </div>
      {saved === null && <p className="mt-2 text-xs text-amber-300">No date set. The countdown is hidden for students.</p>}
      {msg && <p role="status" className="mt-2 text-sm text-slate-300">{msg}</p>}
    </section>
  );
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const u = await fetch("/api/admin/users", { cache: "no-store" });
      if (!u.ok) throw new Error();
      setUsers((await u.json()).users); setError("");
    } catch { setError("Could not load admin data. Refresh to try again."); }
  }, []);

  useEffect(() => { load(); const t = setInterval(load, 60_000); return () => clearInterval(t); }, [load]);

  const change = async (u: UserRow, action: "block" | "restore") => {
    const who = u.name ?? u.email;
    if (action === "block" && !window.confirm(`Block ${who}? They lose access immediately.`)) return;
    setBusy(u.id);
    const err = await setUserStatus(u.id, action);
    if (err) setError(err); else await load();
    setBusy(null);
  };

  return (
    <main className="page-enter mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <PageHeader title="Admin" icon={<Icon name="compass" size={24} />}>See how everyone is studying, and block or restore access.</PageHeader>
      {error && <p role="alert" className="card mb-4 p-4 text-rose-300">{error}</p>}

      <ExamDateCard />

      <section className="card p-6" aria-labelledby="users-title">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="users-title" className="text-lg font-semibold text-white">Users {users && <span className="text-slate-500">({users.length})</span>}</h2>
          <button type="button" onClick={load} className="btn-ghost">Refresh</button>
        </div>
        {!users && !error && <p className="text-slate-400">Loading users…</p>}
        {users && users.length === 0 && <p className="text-slate-400">Nobody has signed up yet.</p>}
        {users && users.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-left text-sm">
              <thead className="text-slate-500">
                <tr>{["User", "Access", "Streak (now / best)", "Today", "7 days", "Total", "Last active", ""].map((h) => <th key={h} className="py-2 pr-4 font-normal">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((u) => (
                  <tr key={u.id} className="align-middle">
                    <td className="py-3 pr-4">
                      <Link href={`/admin/users/${u.id}`} prefetch={false} className="font-medium text-slate-100 hover:underline">{u.name ?? u.email}</Link>
                      {u.name && <div className="text-xs text-slate-500">{u.email}</div>}
                    </td>
                    <td className="pr-4"><StatusChip status={u.status} reason={u.reason} isAdmin={u.isAdmin} /></td>
                    <td className="pr-4 text-slate-300">{u.currentStreak} / {u.longestStreak}</td>
                    <td className="pr-4 text-slate-300">{fmtDuration(u.todaySeconds)}</td>
                    <td className="pr-4 text-slate-300">{fmtDuration(u.weekSeconds)}</td>
                    <td className="pr-4 text-slate-300">{fmtDuration(u.totalSeconds)}</td>
                    <td className="pr-4 whitespace-nowrap text-slate-400">{timeAgo(u.lastActiveAt)}</td>
                    <td className="whitespace-nowrap py-2 text-right">
                      <Link href={`/admin/users/${u.id}`} prefetch={false} className="btn-ghost mr-2 !min-h-9 !px-3 text-xs">Details</Link>
                      {!u.isAdmin && (u.status === "blocked"
                        ? <button type="button" disabled={busy === u.id} onClick={() => change(u, "restore")} className="btn-ghost mr-2 !min-h-9 !px-3 text-xs">Restore</button>
                        : <button type="button" disabled={busy === u.id} onClick={() => change(u, "block")} className="btn-ghost mr-2 !min-h-9 !px-3 text-xs">Block</button>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
