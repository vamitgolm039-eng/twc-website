"use client";

import { useEffect, useState } from "react";
import type { WatchSlot } from "@/lib/prayer-watch";

const time = (iso: string) => new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Accra" }).format(new Date(iso));
const day = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Accra" }).format(new Date(iso));

/** 24 hours of prayer before the convocation: tap a 30-minute slot and add your name. */
export function PrayerWatch({ slots: initial, title }: { slots: WatchSlot[]; title: string }) {
  const [slots, setSlots] = useState(initial);
  const [picked, setPicked] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  // Slots that have passed are greyed out once the page is open (the server copy can be a few minutes old).
  const [now, setNow] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock is only known in the browser
    setNow(Date.now());
  }, []);

  const covered = slots.filter((s) => s.count > 0).length;
  const days = [...new Set(slots.map((s) => day(s.start)))];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!picked) return;
    setState("loading");
    try {
      const res = await fetch("/api/prayer-watch", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slot: picked, name }) });
      const j = await res.json();
      if (!j.ok) throw new Error(j.error);
      setSlots((ss) => ss.map((s) => (s.start === picked ? { ...s, count: s.count + 1, names: s.names.length < 3 ? [...s.names, j.name] : s.names } : s)));
      setState("done");
      setMsg(`Thank you! You're praying ${day(picked)} at ${time(picked)}. Set an alarm so you don't miss it.`);
      setPicked(null);
    } catch (err) {
      setState("error");
      setMsg(err instanceof Error && err.message ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <p className="text-lg text-slate-700">
          <strong className="font-display text-3xl font-black text-royal-700">{covered}</strong> of {slots.length} half-hours covered for {title}
        </p>
        <div className="h-3 w-full max-w-xs overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
          <div className="h-full rounded-full bg-gold-500 transition-all" style={{ width: `${(covered / slots.length) * 100}%` }} />
        </div>
      </div>

      {days.map((d) => (
        <div key={d} className="mt-8">
          <h3 className="font-display text-sm font-bold tracking-widest text-slate-500 uppercase">{d}</h3>
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-8">
            {slots
              .filter((s) => day(s.start) === d)
              .map((s) => {
                const past = now > 0 && new Date(s.start).getTime() + 30 * 60 * 1000 < now;
                const active = picked === s.start;
                return (
                  <li key={s.start}>
                    <button
                      type="button"
                      disabled={past}
                      onClick={() => {
                        setPicked(s.start);
                        setState("idle");
                      }}
                      aria-pressed={active}
                      title={s.names.length ? `Praying: ${s.names.join(", ")}${s.count > s.names.length ? ` +${s.count - s.names.length}` : ""}` : "Nobody yet"}
                      className={`flex h-full w-full flex-col items-center rounded-xl border-2 px-1 py-2 text-center text-sm transition ${
                        active
                          ? "border-royal-700 bg-royal-700 text-white"
                          : s.count > 0
                            ? "border-gold-500 bg-gold-500/15 text-navy-950 hover:border-royal-600"
                            : "border-slate-200 bg-white text-navy-950 hover:border-royal-600"
                      } disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      <span className="font-bold">{time(s.start)}</span>
                      <span className={`text-xs ${active ? "text-white/80" : "text-slate-500"}`}>{s.count > 0 ? `${s.count} praying` : "Open"}</span>
                    </button>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}

      {picked && (
        <form onSubmit={submit} className="mt-8 flex flex-col gap-3 rounded-2xl border-2 border-royal-700 bg-white p-5 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label htmlFor="watch-name" className="label">
              Your name, to pray {day(picked)} at {time(picked)}
            </label>
            <input id="watch-name" className="field" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={40} autoComplete="given-name" />
            <p className="mt-1 text-xs text-slate-500">Only your first name is shown.</p>
          </div>
          <button type="submit" disabled={state === "loading"} className="btn-primary">
            {state === "loading" ? "Saving…" : "I'll pray at this time"}
          </button>
        </form>
      )}
      {msg && state !== "idle" && (
        <p role="status" className={`mt-4 font-semibold ${state === "error" ? "text-red-600" : "text-green-700"}`}>
          {msg}
        </p>
      )}
    </div>
  );
}
