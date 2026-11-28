/** Biology launch gate. Until BIOLOGY_LAUNCH_AT only admins can open /biology; everyone else is sent to the countdown at /biology-soon.
 *  It is enforced in middleware.ts (server clock), so it cannot be bypassed from the browser. After the time passes it
 *  unlocks by itself: nothing to redeploy or switch off. To move the date, change the one line below and redeploy. */
export const BIOLOGY_LAUNCH_AT = Date.parse("2026-11-29T17:00:00+05:30"); // 29 Nov 2026, 5:00 PM IST

export const biologyLocked = (now: number = Date.now()) => now < BIOLOGY_LAUNCH_AT;
export const isBiologyPath = (pathname: string) => /^\/biology(\/|$)/.test(pathname);
