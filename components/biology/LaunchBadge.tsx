"use client";

import { useEffect, useState } from "react";
import { biologyLocked } from "@/lib/launch";

/** Small "launching" tag on the Biology tile. Rendered after mount only, so a statically built page never shows a stale tag. */
export default function LaunchBadge() {
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    const check = () => setLocked(biologyLocked());
    check();
    const t = window.setInterval(check, 30_000);
    return () => window.clearInterval(t);
  }, []);
  if (!locked) return null;
  return <span className="bio-badge">Launching 29 Nov · 5 PM</span>;
}
