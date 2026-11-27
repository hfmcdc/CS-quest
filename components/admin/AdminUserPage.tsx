"use client";

import { useCallback, useEffect, useState } from "react";
import { BackLink, PageHeader } from "@/components/ui";
import Icon from "@/components/Icon";
import StatsView from "@/components/stats/StatsView";
import { StatusChip, setUserStatus } from "@/components/admin/common";
import { fmtDateTime, timeAgo } from "@/lib/format";
import type { Stats } from "@/lib/stats";

interface Payload {
  user: { id: string; email: string; name: string | null; status: string; reason: string | null; isAdmin: boolean; redeemedAt: string | null; lastActiveAt: string | null; createdAt: string };
  stats: Stats;
}

export default function AdminUserPage({ id }: { id: string }) {
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/admin/users/${id}`, { cache: "no-store" });
      if (!r.ok) throw new Error();
      setData(await r.json()); setError("");
    } catch { setError("Could not load this user."); }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const change = async (action: "block" | "restore" | "revoke") => {
    if (action === "block" && !window.confirm("Block this user? They lose access immediately.")) return;
    if (action === "revoke" && !window.confirm("Revoke access? They lose access immediately and need a NEW code to use CS Quest again.")) return;
    setBusy(true);
    const err = await setUserStatus(id, action);
    if (err) setError(err); else await load();
    setBusy(false);
  };

  const u = data?.user;
  return (
    <main className="page-enter mx-auto max-w-5xl px-5 py-10 sm:py-14">
      <div className="mb-6"><BackLink href="/admin">All users</BackLink></div>
      {error && <p role="alert" className="card mb-4 p-4 text-rose-300">{error}</p>}
      {!data && !error && <p className="text-slate-400">Loading…</p>}
      {data && u && (
        <>
          <PageHeader title={u.name ?? u.email} icon={<Icon name="compass" size={24} />}>{u.name ? u.email : ""}</PageHeader>
          <div className="card mb-4 flex flex-wrap items-center justify-between gap-4 p-5">
            <dl className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
              <div><dt className="text-slate-500">Access</dt><dd className="mt-1"><StatusChip status={u.status} reason={u.reason} isAdmin={u.isAdmin} /></dd></div>
              <div><dt className="text-slate-500">Last active</dt><dd className="mt-1 text-slate-200">{timeAgo(u.lastActiveAt)}</dd></div>
              <div><dt className="text-slate-500">Code redeemed</dt><dd className="mt-1 text-slate-200">{u.redeemedAt ? fmtDateTime(u.redeemedAt) : "Not yet"}</dd></div>
            </dl>
            {!u.isAdmin && (
              <div className="flex flex-wrap gap-3">
                {u.status === "blocked"
                  ? <button type="button" disabled={busy} onClick={() => change("restore")} className="btn-primary">Restore access</button>
                  : <button type="button" disabled={busy} onClick={() => change("block")} className="btn-ghost">Block access</button>}
                {u.status !== "pending" && <button type="button" disabled={busy} onClick={() => change("revoke")} className="btn-ghost">Revoke (needs new code)</button>}
              </div>
            )}
          </div>
          <StatsView stats={data.stats} />
        </>
      )}
    </main>
  );
}
