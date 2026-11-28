/** One consistent icon set (24px grid, 1.75 stroke) so every screen shares the same visual language. */
const PATHS = {
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4",
  moon: "M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.8 6.8 0 0 0 9.7 9.7z",
  monitor: "M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8.5 21h7M12 17v4",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  chart: "M5 20V11M12 20V4M19 20v-6",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c0-3.8 3.4-6 7.5-6s7.5 2.2 7.5 6",
  play: "M8 5.5v13l10.5-6.5z",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20.5h7M10 17h4",
  home: "M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10",
  code: "m16 18 6-6-6-6M8 6l-6 6 6 6",
  sigma: "M18 7V4H6l6.5 8L6 20h12v-3",
  flask: "M9 3h6M10 3v6.2L4.6 18.6A1.6 1.6 0 0 0 6 21h12a1.6 1.6 0 0 0 1.4-2.4L14 9.2V3M7.6 15h8.8",
  book: "M3 5.5A1.5 1.5 0 0 1 4.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H3zM21 5.5A1.5 1.5 0 0 0 19.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z",
  cards: "m12 3 9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5",
  target: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 11.2a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6z",
  flame: "M12 3c.6 3.6 5 5.2 5 10.2a5 5 0 0 1-10 0c0-2.1 1-3.4 2.2-4.6.1 1.9.9 2.9 1.9 3.3-.5-3.2-.6-5.6.9-8.9z",
  compass: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.8 8.2l-2.1 5.5-5.5 2.1 2.1-5.5z",
  back: "M19 12H5m7 7-7-7 7-7",
  forward: "M5 12h14m-7-7 7 7-7 7",
  chevron: "m6 9 6 6 6-6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z",
  warn: "M12 4 3 20h18zM12 10v4M12 17.2v.1",
  table: "M4 5h16v14H4zM4 10h16M10 5v14",
  sound: "M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13",
  mute: "M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6",
  atom: "M2.5 12a9.5 3.4 0 1 1 19 0 9.5 3.4 0 1 1-19 0zM7.25 3.77a9.5 3.4 60 1 1 9.5 16.46 9.5 3.4 60 1 1-9.5-16.46zM16.75 3.77a9.5 3.4 120 1 1-9.5 16.46 9.5 3.4 120 1 1 9.5-16.46zM12 11.2a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6z",
  bell: "M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9zM10 20a2 2 0 0 0 4 0",
  leaf: "M20 4C10 4 5 9 5 15a4 4 0 0 0 4 4c6 0 11-5 11-15zM4 21c3-5 6-8 10-11",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 20, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d={PATHS[name]} />
    </svg>
  );
}
