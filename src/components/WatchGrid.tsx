"use client";

import { useMemo, useState } from "react";
import { useLightbox, VideoCard } from "@/components/GalleryGrid";
import type { GalleryItem } from "@/data/gallery";

export type WatchItem = GalleryItem & {
  part: "full" | "night" | "invite"; // a full ministration, a clip from the night, or an invitation posted before it
  year: number | null; // null = from the 2023–2025 journey, year unknown
  theme?: string;
};

const parts = [
  { id: "full", title: "Full ministrations" },
  { id: "night", title: "Moments from the nights" },
  { id: "invite", title: "Invitations" },
] as const;

const FIRST = 12; // short clips shown before "Show more" (half as many on phones)

const when = (v: WatchItem) => [v.theme, v.year ?? "2023–2025"].filter(Boolean).join(", ");

// Every TWC video in one place, the longest first. Search by minister, song or year; nothing plays (or uses data)
// until you tap it.
export function WatchGrid({ items }: { items: WatchItem[] }) {
  const [q, setQ] = useState("");
  const [year, setYear] = useState<number | "all">("all");
  const [opened, setOpened] = useState<Record<string, number>>({}); // how many times "Show more" was tapped in each part
  const years = useMemo(() => [...new Set(items.map((i) => i.year).filter((y): y is number => y !== null))].sort((a, b) => b - a), [items]);

  const words = q.trim().toLowerCase();
  const shown = items.filter((i) => (year === "all" || i.year === year) && (!words || `${i.alt} ${when(i)}`.toLowerCase().includes(words)));
  const groups = parts.map((p) => ({ ...p, videos: shown.filter((v) => v.part === p.id) })).filter((g) => g.videos.length > 0);
  const { open, lightbox } = useLightbox(groups.flatMap((g) => g.videos));

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search a minister, song or theme…"
          aria-label="Search videos"
          className="w-full rounded-full border border-slate-300 px-5 py-3 text-navy-950 sm:max-w-md"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by year">
          {(["all", ...years] as const).map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYear(y)}
              aria-pressed={year === y}
              className={`min-h-11 rounded-full px-4 py-2 text-sm font-bold ${year === y ? "bg-navy-950 text-white" : "bg-mist text-navy-950 hover:bg-slate-200"}`}
            >
              {y === "all" ? "All" : y}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 && <p className="mt-10 text-center text-slate-600">No video matches that yet.</p>}

      {groups.map((g) => {
        const full = g.id === "full";
        const taps = opened[g.id] ?? 0;
        const limit = full || words ? Infinity : FIRST * (taps + 1); // a search shows everything it finds
        const fewerOnPhones = !full && !words && taps === 0;
        return (
          <section key={g.id} aria-label={g.title} className="mt-12 sm:mt-16">
            <h2 className="text-3xl sm:text-4xl">{g.title}</h2>
            <ul className={`mt-6 grid gap-x-3 gap-y-6 sm:gap-x-4 ${full ? "sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6"}`}>
              {g.videos.slice(0, limit).map((v, i) => (
                <li key={v.src} className={fewerOnPhones && i >= FIRST / 2 ? "max-sm:hidden" : ""}>
                  <VideoCard upright={!full} item={v} onOpen={() => open(v)} />
                  <p className="mt-2 text-sm text-slate-600">{when(v)}</p>
                </li>
              ))}
            </ul>
            {(g.videos.length > limit || (fewerOnPhones && g.videos.length > FIRST / 2)) && (
              <div className={`mt-8 text-center ${g.videos.length > limit ? "" : "sm:hidden"}`}>
                <button type="button" onClick={() => setOpened((o) => ({ ...o, [g.id]: taps + 1 }))} className="btn-ghost">
                  Show more
                </button>
              </div>
            )}
          </section>
        );
      })}
      {lightbox}
    </>
  );
}
