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

interface Bc { id: number; title: string; body: string; send_at: string; status: string; sent_at: string | null; push_sent: number; push_failed: number }

function BroadcastCard() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [when, setWhen] = useState<"now" | "later">("now");
  const [at, setAt] = useState("");
  const [list, setList] = useState<Bc[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [bad, setBad] = useState(false);

  const load = useCallback(async () => {
    try { const r = await fetch("/api/admin/broadcasts", { cache: "no-store" }); if (r.ok) setList((await r.json()).broadcasts); } catch { /* ignore */ }
  }, []);
  useEffect(() => { load(); }, [load]);

  const send = async () => {
    setMsg(""); setBad(false);
    if (when === "later" && (!at || Date.parse(at) <= Date.now())) { setBad(true); setMsg("Pick a time in the future."); return; }
    if (when === "now" && !window.confirm("Send this to every student right now?")) return;
    setBusy(true);
    try {
      const r = await fetch("/api/admin/broadcasts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, body, sendAt: when === "later" ? new Date(at).toISOString() : null }) });
      const j = await r.json();
      if (!r.ok) { setBad(true); setMsg(j.error ?? "Could not send."); }
      else {
        setMsg(j.warning ?? (j.status === "sent" ? `Sent to ${j.sent} device${j.sent === 1 ? "" : "s"}. It also appears under every student's bell.` : "Scheduled. It goes out within 15 minutes of the chosen time."));
        setTitle(""); setBody(""); setAt(""); load();
      }
    } catch { setBad(true); setMsg("Network problem. Try again."); }
    setBusy(false);
  };
  const cancel = async (id: number) => {
    await fetch("/api/admin/broadcasts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    load();
  };

  return (
    <section className="card mb-6 p-6" aria-labelledby="bc-title">
      <h2 id="bc-title" className="text-lg font-semibold text-white">Send an announcement</h2>
      <p className="mt-1 text-sm text-slate-400">For updates or maintenance. Students with notifications on get a push, and every student sees it under the bell in the top bar.</p>
      <div className="mt-3 grid gap-2">
        <input value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} placeholder="Title (e.g. Maintenance tonight)" aria-label="Announcement title" className="rounded-lg border border-white/15 bg-transparent px-3 py-2 text-white" />
        <textarea value={body} maxLength={200} rows={3} onChange={(e) => setBody(e.target.value)} placeholder="Message (up to 200 characters)" aria-label="Announcement message" className="rounded-lg border border-white/15 bg-transparent px-3 py-2 text-white" />
        <p className="text-right text-xs text-slate-500">{body.length}/200</p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300">
          <label className="flex items-center gap-2"><input type="radio" name="bc-when" checked={when === "now"} onChange={() => setWhen("now")} />Send now</label>
          <label className="flex items-center gap-2"><input type="radio" name="bc-when" checked={when === "later"} onChange={() => setWhen("later")} />Schedule</label>
          {when === "later" && <input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Send time" className="rounded-lg border border-white/15 bg-transparent px-3 py-1.5 text-white" />}
        </div>
        <div><button type="button" className="btn-primary" disabled={busy || !title.trim() || !body.trim()} onClick={send}>{busy ? "Sending…" : when === "now" ? "Send to everyone" : "Schedule"}</button></div>
        {msg && <p role={bad ? "alert" : "status"} className={`text-sm ${bad ? "text-rose-300" : "text-slate-300"}`}>{msg}</p>}
      </div>
      {list.length > 0 && (
        <ul className="mt-4 divide-y divide-white/10 text-sm">
          {list.map((b) => (
            <li key={b.id} className="flex items-start gap-3 py-2">
              <span className="min-w-0 flex-1"><span className="font-medium text-white">{b.title}</span><span className="block text-slate-400">{b.body}</span>
                <span className="block text-xs text-slate-500">{b.status === "scheduled" ? `Scheduled for ${new Date(b.send_at).toLocaleString()}` : b.status === "sent" ? `Sent ${new Date(b.sent_at ?? b.send_at).toLocaleString()} · ${b.push_sent} pushed${b.push_failed ? `, ${b.push_failed} failed` : ""}` : b.status}</span></span>
              {b.status === "scheduled" && <button type="button" className="btn-ghost !px-2 !py-1 text-xs" onClick={() => cancel(b.id)}>Cancel</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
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

      <BroadcastCard />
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
