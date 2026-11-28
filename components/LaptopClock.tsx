"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { fmtDuration } from "@/lib/format";
import { MIN_DAY_SECONDS } from "@/lib/access";

/** Laptop only (top right of Home): the time and date, and how much of today's study goal is done, so the student can see how the day is going. */
export default function LaptopClock({ studiedSeconds }: { studiedSeconds: number | null }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  if (!now) return null;

  const time = now.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
  const [clock, ampm] = [time.replace(/\s?[ap]m$/i, ""), (time.match(/[ap]m$/i)?.[0] ?? "").toUpperCase()];
  const date = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const left = studiedSeconds === null ? null : Math.max(0, MIN_DAY_SECONDS - studiedSeconds);

  return (
    <div className="absolute right-0 top-0 hidden text-right md:block" aria-label="Current time">
      <p className="flex items-baseline justify-end gap-1.5 tabular-nums">
        <span key={clock} className="a-fade text-4xl font-semibold tracking-tight text-white">{clock}</span>
        <span className="text-sm font-medium text-slate-400">{ampm}</span>
      </p>
      <p className="mt-0.5 text-sm text-slate-400">{date}</p>
      {left !== null && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400">
          <Icon name="target" size={14} className={left === 0 ? "text-emerald-300" : "text-slate-400"} />
          {left === 0 ? `Goal reached · ${fmtDuration(studiedSeconds ?? 0)} today` : `${fmtDuration(left)} left for today's goal`}
        </p>
      )}
    </div>
  );
}
