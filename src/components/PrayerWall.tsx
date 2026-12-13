"use client";

import { useEffect, useState } from "react";
import type { Prayer } from "@/lib/content";

const KEY = "twc-prayed";
const ago = (iso: string) => {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? "Today" : d === 1 ? "Yesterday" : d < 30 ? `${d} days ago` : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
};

/** Approved prayer requests with an "I prayed" button. Each visitor can pray for a request once (remembered on their device). */
export function PrayerWall({ prayers, limit }: { prayers: Prayer[]; limit?: number }) {
  const [prayed, setPrayed] = useState<string[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>(() => Object.fromEntries(prayers.map((p) => [p.id, p.prayed_count])));

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only state after the page loads
      setPrayed(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
    } catch {}
  }, []);

  async function pray(id: string) {
    if (prayed.includes(id)) return;
    const next = [...prayed, id];
    setPrayed(next);
    setCounts((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
    try {
      localStorage.setItem(KEY, JSON.stringify(next.slice(-500)));
    } catch {}
    try {
      const res = await fetch("/api/prayer/pray", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
      const json = await res.json();
      if (res.ok && typeof json.count === "number") setCounts((c) => ({ ...c, [id]: json.count }));
    } catch {}
  }

  const list = limit ? prayers.slice(0, limit) : prayers;
  if (!list.length) return <p className="rounded-2xl bg-mist p-6 text-center text-slate-600">No prayer requests on the wall yet. Be the first to share one.</p>;

  return (
    <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
      {list.map((p) => {
        const done = prayed.includes(p.id);
        const n = counts[p.id] ?? 0;
        return (
          <li key={p.id} className="mb-5 break-inside-avoid rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            {p.status === "answered" && (
              <span className="mb-3 inline-block rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">Answered prayer 🙌</span>
            )}
            <p className="whitespace-pre-line text-slate-700">{p.body}</p>
            <p className="mt-4 text-sm font-semibold text-navy-950">
              {p.name} <span className="font-normal text-slate-400">· {ago(p.created_at)}</span>
            </p>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <span className="text-sm text-slate-500">{n === 0 ? "Be the first to pray" : `${n} ${n === 1 ? "person has" : "people have"} prayed`}</span>
              <button
                type="button"
                onClick={() => pray(p.id)}
                disabled={done}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${done ? "bg-sky-100 text-royal-700" : "bg-navy-950 text-white hover:bg-royal-700"}`}
              >
                {done ? "You prayed 🙏" : "I prayed 🙏"}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
