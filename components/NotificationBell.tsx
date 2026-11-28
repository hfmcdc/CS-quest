"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon";
import { timeAgo } from "@/lib/format";
import { POPOVER_EVENT, announcePopover } from "@/lib/popover";

interface Item { key: string; type: "announcement" | "reminder"; title: string; body: string; at: string; unread: boolean }

/**
 * The bell: a red badge with the unread count, and a small list that opens on tap (like YouTube's).
 * Announcements from the admin and the student's own reminders both appear here; nothing pops up over the page.
 * Opening the list marks everything read, but the items that were new stay highlighted until it is closed.
 */
export default function NotificationBell({ labelled = false }: { labelled?: boolean }) {
  const [items, setItems] = useState<Item[]>([]);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/notifications", { cache: "no-store" });
      if (!r.ok) return;
      setItems((await r.json()).items ?? []);
      setLoaded(true);
    } catch { /* offline: keep what we have */ }
  }, []);

  useEffect(() => {
    load();
    const onVis = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", onVis);
    const id = window.setInterval(() => { if (document.visibilityState === "visible") load(); }, 5 * 60_000);
    return () => { document.removeEventListener("visibilitychange", onVis); window.clearInterval(id); };
  }, [load]);

  // While the list is open the laptop rail stays unfolded beside it.
  useEffect(() => {
    if (!open) return;
    document.documentElement.setAttribute("data-rail-open", "1");
    return () => document.documentElement.removeAttribute("data-rail-open");
  }, [open]);

  // Closes on Escape, on any scroll outside the list, and when the profile menu opens (tapping elsewhere is handled by the backdrop).
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onScroll = (e: Event) => { if (!panelRef.current?.contains(e.target as Node)) close(); };
    const onOther = (e: Event) => { if ((e as CustomEvent).detail !== "bell") close(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener(POPOVER_EVENT, onOther);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("scroll", onScroll, true); window.removeEventListener(POPOVER_EVENT, onOther); };
  }, [open]);

  const unread = items.filter((i) => i.unread).length;

  const toggle = () => {
    if (open) { setOpen(false); return; }
    setFresh(new Set(items.filter((i) => i.unread).map((i) => i.key)));
    announcePopover("bell");
    setOpen(true);
    load();
    if (unread > 0) {
      setItems((l) => l.map((i) => ({ ...i, unread: false })));
      fetch("/api/notifications", { method: "POST" }).catch(() => {});
    }
  };

  const badge = unread > 0 && (
    <span aria-hidden className={`${labelled ? "ml-auto" : "absolute right-1 top-1"} inline-flex h-[1.1rem] min-w-[1.1rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold leading-none text-white`}>
      {unread > 9 ? "9+" : unread}
    </span>
  );
  const label = unread > 0 ? `Notifications, ${unread} new` : "Notifications";

  const panel = open && typeof document !== "undefined" && createPortal(
    <>
      <div className="fixed inset-0 z-[69]" onPointerDown={() => setOpen(false)} onTouchMove={() => setOpen(false)} aria-hidden />
      <div ref={panelRef} role="dialog" aria-label="Notifications"
        className="card fixed z-[70] flex max-h-[70vh] w-[min(24rem,calc(100vw-1.5rem))] flex-col overflow-hidden p-0 shadow-xl right-3 top-[calc(3.6rem+env(safe-area-inset-top,0px))] md:bottom-4 md:left-[16rem] md:right-auto md:top-auto">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="text-base font-semibold text-white">Notifications</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close notifications" className="btn-ghost !min-h-8 !px-2 !py-1 text-xs">Close</button>
        </div>
        <div className="overflow-y-auto overscroll-contain">
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-400">{loaded ? "You're all caught up." : "Loading…"}</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {items.map((i) => (
                <li key={i.key} className={`flex gap-3 px-4 py-3 ${fresh.has(i.key) ? "bg-white/[0.05]" : ""}`}>
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[rgb(var(--ac))]">
                    <Icon name={i.type === "announcement" ? "spark" : "bell"} size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium leading-snug text-white">{i.title}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-slate-300">{i.body}</span>
                    <span className="mt-1 block text-xs text-slate-500">{timeAgo(i.at)}</span>
                  </span>
                  {fresh.has(i.key) && <span aria-label="New" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[rgb(var(--ac))]" />}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>,
    document.body,
  );

  return (
    <>
      {labelled ? (
        <button type="button" onClick={toggle} aria-label={label} aria-haspopup="dialog" aria-expanded={open} className="side-btn">
          <span className="relative inline-flex">
            <Icon name="bell" size={22} className={unread > 0 ? "a-ring" : ""} />
            {unread > 0 && <span aria-hidden className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-[#0b1222]" />}
          </span>
          <span className="side-label">Notifications</span>{badge}
        </button>
      ) : (
        <button type="button" onClick={toggle} aria-label={label} aria-haspopup="dialog" aria-expanded={open}
          className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/[0.06] hover:text-white">
          <Icon name="bell" size={20} className={unread > 0 ? "a-ring" : ""} />{badge}
        </button>
      )}
      {panel}
    </>
  );
}
