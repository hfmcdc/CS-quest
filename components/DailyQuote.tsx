"use client";

import { useEffect, useState } from "react";
import { QUOTES, quoteOfTheDay } from "@/lib/dailyQuote";

/** Today's quote. Starts on a fixed line so server and browser agree, then switches to the day's quote. Re-checks when the tab regains focus, so it rolls over at midnight. */
export default function DailyQuote({ className = "" }: { className?: string }) {
  const [q, setQ] = useState(QUOTES[0]);
  useEffect(() => {
    const update = () => setQ(quoteOfTheDay());
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return <span className={className}>{q}</span>;
}
