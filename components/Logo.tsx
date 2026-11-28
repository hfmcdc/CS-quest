import { useId } from "react";

/** The Quest MC app logo, also used for the browser icon.
 *  The gradient id is unique per instance: the logo is rendered in both the (hidden) desktop sidebar and the phone top bar,
 *  and a shared id made the ring vanish on phones because the browser resolved it to the hidden copy. */
export default function Logo({ size = 48 }: { size?: number }) {
  const gid = `qmc-g-${useId().replace(/:/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" role="img" aria-label="Quest MC logo">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2dd4bf" />
          <stop offset="1" stopColor="#7dd3fc" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="#08181a" />
      <circle cx="240" cy="240" r="120" fill="none" stroke={`url(#${gid})`} strokeWidth="40" />
      <path d="M296 296 L352 352" stroke={`url(#${gid})`} strokeWidth="40" strokeLinecap="round" />
      <path d="M192 205 L234 240 L192 275" fill="none" stroke="#e3f3f1" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M290 216 V264 M266 240 H314" stroke="#e3f3f1" strokeWidth="22" strokeLinecap="round" />
    </svg>
  );
}
