"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import { createClient } from "@/lib/supabase/client";
import { useCached, clearUserCache } from "@/lib/userCache";
import { customAvatar, fileToAvatar, setCustomAvatar, useAvatar } from "@/lib/avatar";
import { POPOVER_EVENT, announcePopover } from "@/lib/popover";

/**
 * Phone top bar: the student's picture. Tap it to see name, email, Change photo and Sign out.
 * It closes by itself when you tap anywhere else, scroll, press Escape, open the bell or change screen.
 */
export default function ProfileMenu({ placement = "bar" }: { placement?: "bar" | "rail" }) {
  const me = useCached<{ name: string | null; email: string | null; avatar?: string | null }>("me", "/api/me").data;
  const photo = useAvatar(me?.avatar);
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(false);
  const [err, setErr] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const initial = (me?.name ?? me?.email ?? "S").trim().charAt(0).toUpperCase();

  useEffect(() => { setPicked(customAvatar() !== null); }, [photo]);
  useEffect(() => { setOpen(false); }, [path]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onScroll = (e: Event) => { if (!panel.current?.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onOther = (e: Event) => { if ((e as CustomEvent).detail !== "profile") close(); };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener(POPOVER_EVENT, onOther);
    return () => { window.removeEventListener("scroll", onScroll, true); window.removeEventListener("keydown", onKey); window.removeEventListener(POPOVER_EVENT, onOther); };
  }, [open]);

  const toggle = () => { if (open) { setOpen(false); return; } setErr(""); announcePopover("profile"); setOpen(true); };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try { setCustomAvatar(await fileToAvatar(f)); setOpen(false); }
    catch (e) { setErr(e instanceof Error ? e.message : "Could not use this image."); }
    if (file.current) file.current.value = "";
  };
  const signOut = async () => { clearUserCache(); await createClient().auth.signOut(); window.location.assign("/signup"); };

  const pic = (cls: string) => (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[rgb(var(--ac))] font-semibold text-[color:var(--on-ac)] ${cls}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" /> : initial}
    </span>
  );

  useEffect(() => {
    if (!open || placement !== "rail") return;
    document.documentElement.setAttribute("data-rail-open", "1");
    return () => document.documentElement.removeAttribute("data-rail-open");
  }, [open, placement]);

  const menu = open && typeof document !== "undefined" && createPortal(
    <>
      <div className="fixed inset-0 z-[69]" onPointerDown={() => setOpen(false)} onTouchMove={() => setOpen(false)} aria-hidden />
      <div ref={panel} role="dialog" aria-label="Your profile"
        className={`card fixed z-[70] w-[min(20rem,calc(100vw-1.5rem))] p-4 shadow-xl ${placement === "rail" ? "bottom-4 left-[16rem]" : "right-3 top-[calc(3.6rem+env(safe-area-inset-top,0px))]"}`}>
        <div className="flex items-center gap-3">
          {pic("h-14 w-14 text-xl")}
          <span className="min-w-0">
            <span className="block truncate font-semibold text-white">{me?.name ?? "Student"}</span>
            <span className="block truncate text-sm text-slate-400">{me?.email ?? ""}</span>
          </span>
        </div>
        {err && <p role="alert" className="mt-3 text-sm text-rose-300">{err}</p>}
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" onClick={() => file.current?.click()} className="btn-ghost justify-start"><Icon name="user" size={18} />Change photo</button>
          {picked && <button type="button" onClick={() => { setCustomAvatar(null); setOpen(false); }} className="btn-ghost justify-start">Use Google photo</button>}
          <button type="button" onClick={signOut} className="btn-ghost justify-start text-rose-300"><Icon name="back" size={18} />Sign out</button>
        </div>
      </div>
    </>,
    document.body,
  );

  return (
    <>
      {/* The picker lives outside the popup so it survives the popup closing */}
      <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      {placement === "rail" ? (
        <button type="button" onClick={toggle} aria-label="Your profile" aria-haspopup="dialog" aria-expanded={open} className="side-btn !h-14">
          <span className="-ml-0.5">{pic("h-9 w-9 text-sm ring-2 ring-white/15")}</span>
          <span className="side-label min-w-0 text-left leading-tight">
            <span className="block truncate text-sm font-medium text-white">{me?.name ?? "Student"}</span>
            <span className="block truncate text-xs text-slate-400">{me?.email ?? ""}</span>
          </span>
        </button>
      ) : (
        <button type="button" onClick={toggle} aria-label="Your profile" aria-haspopup="dialog" aria-expanded={open}
          className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full">
          {pic("h-8 w-8 text-sm ring-2 ring-white/15")}
        </button>
      )}
      {menu}
    </>
  );
}
