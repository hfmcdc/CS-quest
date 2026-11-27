"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/ui";
import Icon from "@/components/Icon";
import { StatusChip, STATUS_STYLE, setUserStatus } from "@/components/admin/common";
import { fmtDateTime, fmtDuration, timeAgo } from "@/lib/format";

interface UserRow {
  id: string; email: string; name: string | null; status: string; reason: string | null; isAdmin: boolean;
  lastActiveAt: string | null; redeemedAt: string | null; totalSeconds: number; todaySeconds: number; weekSeconds: number;
  currentStreak: number; longestStreak: number;
}
interface CodeRow { code: string; created_at: string; expires_at: string; redeemed_at: string | null; redeemed_by_email: string | null; redeemed_by_name: string | null; state: string }

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [codes, setCodes] = useState<CodeRow[]>([]);
  const [fresh, setFresh] = useState<{ code: string; expires_at: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [u, c] = await Promise.all([fetch("/api/admin/users", { cache: "no-store" }), fetch("/api/admin/codes", { cache: "no-store" })]);
      if (!u.ok || !c.ok) throw new Error();
      setUsers((await u.json()).users); setCodes((await c.json()).codes); setError("");
    } catch { setError("Could not load admin data. Refresh to try again."); }
  }, []);

  useEffect(() => { load(); const t = setInterval(load, 60_000); return () => clearInterval(t); }, [load]);

  const generate = async () => {
    setBusy("code"); setCopied(false);
    const r = await fetch("/api/admin/codes", { method: "POST" });
    if (r.ok) { setFresh(await r.json()); await load(); } else setError("Could not generate a code.");
    setBusy(null);
  };

  const copy = async () => { if (fresh) { try { await navigator.clipboard.writeText(fresh.code); setCopied(true); } catch { /* clipboard blocked */ } } };

  const change = async (u: UserRow, action: "block" | "restore" | "revoke") => {
    const who = u.name ?? u.email;
    if (action === "block" && !window.confirm(`Block ${who}? They lose access immediately.`)) return;
    if (action === "revoke" && !window.confirm(`Revoke ${who}'s access? They lose access immediately and need a NEW code to use CS Quest again.`)) return;
    setBusy(u.id);
    const err = await setUserStatus(u.id, action);
    if (err) setError(err); else await load();
    setBusy(null);
  };

  return (
    <main className="page-enter mx-auto max-w-6xl px-5 py-10 sm:py-14">
      <PageHeader title="Admin" icon={<Icon name="compass" size={24} />}>Generate access codes, see how everyone is studying, and block or restore access.</PageHeader>
      {error && <p role="alert" className="card mb-4 p-4 text-rose-300">{error}</p>}

      <section className="card mb-6 p-6" aria-labelledby="codes-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="codes-title" className="text-lg font-semibold text-white">Access codes</h2>
            <p className="mt-1 text-sm text-slate-400">One use per code. Unused codes expire 24 hours after they are made.</p>
          </div>
          <button type="button" onClick={generate} disabled={busy === "code"} className="btn-primary">{busy === "code" ? "Generating…" : "Generate code"}</button>
        </div>

        {fresh && (
          <div className="a-rise mt-5 flex flex-wrap items-center gap-4 rounded-2xl border border-cyan-300/30 bg-cyan-300/[0.06] p-4">
            <span className="mono text-2xl font-semibold tracking-widest text-white">{fresh.code}</span>
            <button type="button" onClick={copy} className="btn-ghost">{copied ? "Copied" : "Copy"}</button>
            <span className="text-sm text-slate-400">Expires {fmtDateTime(fresh.expires_at)} (IST)</span>
          </div>
        )}

        {codes.length > 0 && (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="text-slate-500"><tr><th className="py-2 pr-4 font-normal">Code</th><th className="pr-4 font-normal">Status</th><th className="pr-4 font-normal">Made</th><th className="pr-4 font-normal">Expires</th><th className="font-normal">Redeemed by</th></tr></thead>
              <tbody className="divide-y divide-white/5">
                {codes.map((c) => (
                  <tr key={c.code}>
                    <td className="mono py-2.5 pr-4 text-slate-200">{c.code}</td>
                    <td className="pr-4"><span className={`chip ${STATUS_STYLE[c.state]}`}>{c.state}</span></td>
                    <td className="pr-4 text-slate-400">{fmtDateTime(c.created_at)}</td>
                    <td className="pr-4 text-slate-400">{fmtDateTime(c.expires_at)}</td>
                    <td className="text-slate-300">{c.redeemed_by_email ? (c.redeemed_by_name ?? c.redeemed_by_email) : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card p-6" aria-labelledby="users-title">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="users-title" className="text-lg font-semibold text-white">Users {users && <span className="text-slate-500">({users.length})</span>}</h2>
          <button type="button" onClick={load} className="btn-ghost">Refresh</button>
        </div>
        {!users && !error && <p className="text-slate-400">Loading users…</p>}
        {users && users.length === 0 && <p className="text-slate-400">Nobody has signed in yet. Generate a code and share it with a friend.</p>}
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
                      {!u.isAdmin && u.status !== "pending" && (
                        <button type="button" disabled={busy === u.id} onClick={() => change(u, "revoke")} className="btn-ghost !min-h-9 !px-3 text-xs">Revoke</button>)}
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
