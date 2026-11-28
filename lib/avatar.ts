"use client";

import { useEffect, useState } from "react";

/** The student's own picture, chosen in Settings. It is stored on this device only. When none is chosen, the Google account photo is used. */
const KEY = "qmc:avatar";
const EVENT = "qmc-avatar";

export function customAvatar(): string | null {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
export function setCustomAvatar(dataUrl: string | null) {
  try { if (dataUrl) localStorage.setItem(KEY, dataUrl); else localStorage.removeItem(KEY); } catch { /* ignore */ }
  window.dispatchEvent(new Event(EVENT));
}

/** Crops to a centred square and shrinks to 192px, so the saved picture is small (about 10 KB). */
export function fileToAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) return reject(new Error("Please choose an image."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 192;
      const side = Math.min(img.width, img.height);
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d");
      if (!g) { URL.revokeObjectURL(url); return reject(new Error("Could not read this image.")); }
      g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not read this image.")); };
    img.src = url;
  });
}

/** Picture to show: the chosen one if any, otherwise the Google photo (or null). */
export function useAvatar(googleUrl: string | null | undefined): string | null {
  const [mine, setMine] = useState<string | null>(null);
  useEffect(() => {
    const sync = () => setMine(customAvatar());
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return mine ?? googleUrl ?? null;
}
