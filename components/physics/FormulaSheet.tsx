"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { BackLink, PageHeader } from "@/components/ui";

/** Which sheet pages belong to which chapter (the sheet has 20 pages; page 1 is the cover). */
const SECTIONS: { title: string; short: string; from: number; to: number }[] = [
  { title: "Electric Charges and Fields", short: "Charges & Fields", from: 2, to: 4 },
  { title: "Electrostatic Potential and Capacitance", short: "Potential & Capacitance", from: 5, to: 6 },
  { title: "Current Electricity", short: "Current Electricity", from: 7, to: 8 },
  { title: "Moving Charges and Magnetism", short: "Moving Charges", from: 9, to: 10 },
  { title: "Magnetism and Matter", short: "Magnetism & Matter", from: 11, to: 11 },
  { title: "Electromagnetic Induction", short: "EM Induction", from: 12, to: 12 },
  { title: "Alternating Current", short: "Alternating Current", from: 13, to: 13 },
  { title: "Electromagnetic Waves", short: "EM Waves", from: 14, to: 14 },
  { title: "Ray Optics and Optical Instruments", short: "Ray Optics", from: 15, to: 15 },
  { title: "Wave Optics", short: "Wave Optics", from: 16, to: 16 },
  { title: "Dual Nature of Radiation and Matter", short: "Dual Nature", from: 17, to: 17 },
  { title: "Atoms", short: "Atoms", from: 18, to: 18 },
  { title: "Nuclei", short: "Nuclei", from: 19, to: 19 },
  { title: "Semiconductor Electronics", short: "Semiconductors", from: 20, to: 20 },
];
const PAGES = Array.from({ length: 20 }, (_, i) => i + 1);
const chapterOf = (n: number) => SECTIONS.find((s) => n >= s.from && n <= s.to)?.title ?? "Cover";

/** Draws the signed-in student's name across the page, burned into the pixels so any screenshot or saved image carries it. */
function drawMark(ctx: CanvasRenderingContext2D, w: number, h: number, text: string) {
  ctx.save();
  ctx.fillStyle = "rgba(20,20,20,0.13)";
  ctx.font = "bold 30px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const dx = ctx.measureText(text).width + 150, dy = 230;
  ctx.translate(w / 2, h / 2);
  ctx.rotate((-28 * Math.PI) / 180);
  const reach = Math.hypot(w, h) / 2 + dx;
  let row = 0;
  for (let y = -reach; y <= reach; y += dy, row++) for (let x = -reach + (row % 2 ? dx / 2 : 0); x <= reach; x += dx) ctx.fillText(text, x, y);
  ctx.restore();
}

type Loader = (n: number) => Promise<Blob>;

/** One sheet page, drawn on a canvas (there is no <img>, so no "Save image" menu), loaded only when it nears the screen. */
function PageCanvas({ n, mark, load, zoomed = false, lazy = true }: { n: number; mark: string; load: Loader; zoomed?: boolean; lazy?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(!lazy);
  const [state, setState] = useState<"idle" | "ready" | "error">("idle");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (near || !wrap.current) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "700px 0px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [near]);

  useEffect(() => {
    if (!near) return;
    let dead = false;
    setState("idle");
    load(n)
      .then((b) => createImageBitmap(b))
      .then((bmp) => {
        const c = canvas.current; const ctx = c?.getContext("2d");
        if (dead || !c || !ctx) return;
        c.width = bmp.width; c.height = bmp.height;
        ctx.drawImage(bmp, 0, 0);
        drawMark(ctx, bmp.width, bmp.height, mark);
        bmp.close?.();
        setState("ready");
      })
      .catch(() => !dead && setState("error"));
    return () => { dead = true; };
  }, [near, n, mark, load, attempt]);

  return (
    <div ref={wrap} className={zoomed ? "mx-auto w-[230%] max-w-none bg-white sm:w-[160%] lg:w-[1100px]" : "relative w-full bg-white"} style={{ aspectRatio: "1100 / 1556" }}>
      <canvas ref={canvas} role="img" aria-label={`Formula sheet page ${n}: ${chapterOf(n)}`} draggable={false}
        onContextMenu={(e) => e.preventDefault()} onDragStart={(e) => e.preventDefault()}
        className="block h-full w-full select-none" style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none", userSelect: "none", touchAction: zoomed ? "auto" : "pan-y" }} />
      {state !== "ready" && (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-slate-500">
          {state === "error" ? <button type="button" className="btn-ghost" onClick={(e) => { e.stopPropagation(); setAttempt((a) => a + 1); }}>Could not load. Tap to retry</button> : "Loading page…"}
        </div>
      )}
    </div>
  );
}

export default function FormulaSheet() {
  const [zoom, setZoom] = useState<number | null>(null);
  const [mark, setMark] = useState<string | null>(null);
  const blobs = useRef(new Map<number, Promise<Blob>>());

  // Who is signed in decides the name that is drawn on every page.
  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => setMark([j?.name, j?.email].filter(Boolean).join(" · ") || "Quest MC student"))
      .catch(() => setMark("Quest MC student"));
  }, []);

  const load = useCallback<Loader>((n) => {
    let p = blobs.current.get(n);
    if (!p) {
      p = fetch(`/api/physics/formulas/${n}`, { credentials: "same-origin" }).then((r) => { if (!r.ok) throw new Error("load"); return r.blob(); });
      p.catch(() => blobs.current.delete(n));
      blobs.current.set(n, p);
    }
    return p;
  }, []);

  useEffect(() => {
    if (zoom === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setZoom(null); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [zoom]);

  // The sheet is for reading on screen: block the print and save shortcuts, and print nothing from this page.
  useEffect(() => {
    const block = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && ["p", "s"].includes(e.key.toLowerCase())) e.preventDefault(); };
    window.addEventListener("keydown", block);
    return () => window.removeEventListener("keydown", block);
  }, []);

  const jump = (n: number) => document.getElementById(`sheet-p${n}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main className="fs-root theme-phys mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      <style>{"@media print{.fs-root{display:none!important}}"}</style>
      <div className="mb-6"><BackLink href="/physics">Physics</BackLink></div>
      <PageHeader title="Formula sheet" icon={<Icon name="book" size={24} />}>
        Class XII Physics, one page per chapter, for quick revision. Tap a page to zoom in. Every page carries your name, and downloading is turned off.
      </PageHeader>

      <nav aria-label="Jump to a chapter" className="-mx-4 mb-6 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
          {SECTIONS.map((s) => (
            <li key={s.title}>
              <button type="button" onClick={() => jump(s.from)} className="chip whitespace-nowrap border-white/15 text-slate-300">{s.short}</button>
            </li>
          ))}
        </ul>
      </nav>

      <details className="card mb-6 p-4 text-sm">
        <summary className="cursor-pointer font-medium text-white">Two typos to know about on this sheet</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-300">
          <li><strong className="text-white">Alternating Current:</strong> the impedance for L–R and C–R circuits is written without the square root. It should be Z = √(R² + (ωL)²) and Z = √(R² + (1/ωC)²).</li>
          <li><strong className="text-white">Electromagnetic Waves:</strong> the magnetic energy density is shown with μ₀². It should be u<sub>m</sub> = B² / 2μ₀.</li>
        </ul>
      </details>

      {mark === null ? (
        <p className="text-slate-400">Loading…</p>
      ) : (
        <ol className="space-y-5">
          {PAGES.map((n) => (
            <li key={n} id={`sheet-p${n}`} className="scroll-mt-4">
              <p className="mb-1.5 text-xs text-slate-400">Page {n} · {chapterOf(n)}</p>
              <button type="button" onClick={() => setZoom(n)} className="block w-full overflow-hidden rounded-2xl border border-white/15 shadow-sm" aria-label={`Zoom page ${n}, ${chapterOf(n)}`}>
                <PageCanvas n={n} mark={mark} load={load} lazy={n > 2} />
              </button>
            </li>
          ))}
        </ol>
      )}

      {zoom !== null && mark !== null && (
        <div className="fixed inset-0 z-50 bg-black/90" role="dialog" aria-modal="true" aria-label={`Page ${zoom}, zoomed`}>
          <div className="absolute inset-0 overflow-auto" onClick={() => setZoom(null)}>
            <PageCanvas n={zoom} mark={mark} load={load} zoomed lazy={false} />
          </div>
          <div className="pointer-events-none fixed inset-x-0 top-0 flex items-center justify-between gap-2 p-3" style={{ paddingTop: "calc(env(safe-area-inset-top) + .75rem)" }}>
            <span className="pointer-events-auto rounded-lg bg-black/70 px-3 py-1.5 text-xs text-white">Page {zoom} of {PAGES.length}</span>
            <div className="pointer-events-auto flex gap-2">
              <button type="button" className="rounded-lg bg-black/70 px-3 py-2 text-sm text-white disabled:opacity-40" disabled={zoom <= 1} onClick={() => setZoom(zoom - 1)} aria-label="Previous page">Prev</button>
              <button type="button" className="rounded-lg bg-black/70 px-3 py-2 text-sm text-white disabled:opacity-40" disabled={zoom >= PAGES.length} onClick={() => setZoom(zoom + 1)} aria-label="Next page">Next</button>
              <button type="button" className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-black" onClick={() => setZoom(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
