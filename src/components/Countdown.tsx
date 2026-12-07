"use client";

import { useEffect, useState } from "react";

function parts(target: number, now: number) {
  const d = Math.max(0, target - now);
  return {
    Days: Math.floor(d / 86_400_000),
    Hours: Math.floor((d / 3_600_000) % 24),
    Minutes: Math.floor((d / 60_000) % 60),
    Seconds: Math.floor((d / 1000) % 60),
  };
}

export function Countdown({ to }: { to: string }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const p = now === null ? null : parts(target, now);

  return (
    <div role="timer" aria-label="Time until the convocation" className="grid max-w-md grid-cols-4 gap-2 sm:gap-3">
      {(["Days", "Hours", "Minutes", "Seconds"] as const).map((k) => (
        <div key={k} className="rounded-2xl border border-white/15 bg-white/10 px-2 py-3 text-center backdrop-blur">
          <div className="font-display text-3xl font-extrabold text-white tabular-nums sm:text-4xl">
            {p ? String(p[k]).padStart(2, "0") : "--"}
          </div>
          <div className="mt-1 text-[11px] font-semibold tracking-widest text-sky-300 uppercase">{k}</div>
        </div>
      ))}
    </div>
  );
}
