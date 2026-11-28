"use client";

/** Browser-side push helpers. Nothing here runs until the student taps a button; the permission prompt is never shown automatically. */
export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export type PushSupport = "ok" | "unsupported" | "not-configured" | "ios-needs-install";

export function deviceTimezone(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata"; } catch { return "Asia/Kolkata"; }
}

const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = () => window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;

export function pushSupport(): PushSupport {
  if (typeof window === "undefined") return "unsupported";
  if (!VAPID_PUBLIC_KEY) return "not-configured";
  const capable = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  if (!capable) return isIOS() && !isStandalone() ? "ios-needs-install" : "unsupported";
  return "ok";
}

function keyBytes(b64: string): Uint8Array {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function registration() {
  await navigator.serviceWorker.register("/sw.js");
  return navigator.serviceWorker.ready;
}

export async function currentSubscription(): Promise<PushSubscription | null> {
  if (pushSupport() !== "ok") return null;
  try { return await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription() ?? null; } catch { return null; }
}

async function send(sub: PushSubscription) {
  const j = sub.toJSON();
  const r = await fetch("/api/reminders/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: j.endpoint, keys: j.keys }) });
  if (!r.ok) throw new Error("save-failed");
}

/** Remembers that the student deliberately turned notifications off on this device, so Quest MC never turns them back on or nags. */
const OPT_OUT_KEY = "qmc:pushOptOut";
export const pushOptedOut = () => { try { return localStorage.getItem(OPT_OUT_KEY) === "1"; } catch { return false; } };
const setOptOut = (v: boolean) => { try { if (v) localStorage.setItem(OPT_OUT_KEY, "1"); else localStorage.removeItem(OPT_OUT_KEY); } catch { /* ignore */ } };

export type EnableResult = "enabled" | "denied" | "dismissed" | "unsupported" | "push-service" | "error";

const isBrave = () => !!(navigator as unknown as { brave?: unknown }).brave;
/** Plain-language help for a failed enable, so the student knows what to change. */
export function enableHelp(res: EnableResult): string {
  if (res === "push-service") return isBrave()
    ? "Brave blocks push messages by default. Open brave://settings/privacy, turn on \"Use Google Services for push messaging\", restart Brave, then try again."
    : "Your browser's push service could not be reached. Check your internet connection, or try Chrome or Edge.";
  if (res === "unsupported") return "This browser can't show notifications. You'll still see reminders inside Quest MC.";
  return "Could not turn on notifications on this device. You'll still see reminders inside Quest MC.";
}

/** Asks permission (must be called from a tap), subscribes, and saves the subscription on the server. */
export async function enablePush(): Promise<EnableResult> {
  if (pushSupport() !== "ok") return "unsupported";
  try {
    const perm = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
    if (perm === "denied") return "denied";
    if (perm !== "granted") return "dismissed";
    setOptOut(false);
    const reg = await registration();
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) as BufferSource }));
    await send(sub);
    return "enabled";
  } catch (e) {
    const err = e as { name?: string; message?: string };
    return err?.name === "AbortError" || /push service|registration failed/i.test(err?.message ?? "") ? "push-service" : "error";
  }
}

export async function disablePush(): Promise<void> {
  setOptOut(true);
  const sub = await currentSubscription();
  if (!sub) return;
  try { await fetch("/api/reminders/subscribe", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) }); } catch { /* server cleans dead endpoints itself */ }
  try { await sub.unsubscribe(); } catch { /* ignore */ }
}

/** Re-saves an existing subscription (browsers can rotate them). Silent: never prompts. */
export async function resyncPush(): Promise<void> {
  if (pushSupport() !== "ok" || Notification.permission !== "granted" || pushOptedOut()) return;
  const sub = await currentSubscription();
  if (sub) { try { await send(sub); } catch { /* try again next visit */ } }
  else await enablePush();   // permission was already granted, so this never shows a prompt; it just restores a lost subscription
}

/** Resolves once the full-screen loading splash has finished (or after a safe maximum), so a dialog never opens behind it. */
export function afterSplash(maxMs = 12_000): Promise<void> {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const tick = () => (!document.documentElement.hasAttribute("data-splash") || Date.now() - t0 > maxMs ? resolve() : setTimeout(tick, 250));
    tick();
  });
}
