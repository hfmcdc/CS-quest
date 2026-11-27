export const STATUS_STYLE: Record<string, string> = {
  active: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  pending: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  blocked: "border-rose-400/30 bg-rose-400/10 text-rose-300",
  admin: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
  unused: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  used: "border-slate-400/30 bg-slate-400/10 text-slate-300",
  expired: "border-rose-400/30 bg-rose-400/10 text-rose-300",
};

export function StatusChip({ status, reason, isAdmin }: { status: string; reason?: string | null; isAdmin?: boolean }) {
  const key = isAdmin ? "admin" : status;
  const label = isAdmin ? "Admin" : status === "blocked" ? (reason === "inactive" ? "Blocked · inactive" : "Blocked · by admin")
    : status === "pending" ? "Needs code" : status.charAt(0).toUpperCase() + status.slice(1);
  return <span className={`chip whitespace-nowrap ${STATUS_STYLE[key] ?? ""}`}>{label}</span>;
}

/** Shared block / restore call used by the list and the detail page. */
export async function setUserStatus(id: string, action: "block" | "restore" | "revoke"): Promise<string | null> {
  try {
    const r = await fetch(`/api/admin/users/${id}/status`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    if (r.ok) return null;
    return (await r.json().catch(() => ({}))).error ?? "Could not update access.";
  } catch { return "Network problem. Try again."; }
}
