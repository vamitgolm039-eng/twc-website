"use client";

import { useMemo, useState } from "react";

export type WatchItem = {
  key: string;
  kind: "youtube" | "file";
  youtubeId?: string;
  src?: string; // mp4 for "file"
  poster: string;
  title: string;
  year: number | null; // null = from the 2023–2025 journey, year unknown
  theme?: string;
  full?: boolean; // a full ministration / livestream
};

// Every TWC video in one place. Search by minister, song or year; nothing plays (or uses data)
// until you tap it.
export function WatchGrid({ items }: { items: WatchItem[] }) {
  const [q, setQ] = useState("");
  const [year, setYear] = useState<number | "all">("all");
  const [playing, setPlaying] = useState<string | null>(null);
  const years = useMemo(() => [...new Set(items.map((i) => i.year).filter((y): y is number => y !== null))].sort((a, b) => b - a), [items]);

  const shown = items.filter((i) => {
    if (year !== "all" && i.year !== year) return false;
    const t = q.trim().toLowerCase();
    return !t || `${i.title} ${i.theme ?? ""} ${i.year ?? ""}`.toLowerCase().includes(t);
  });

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
              className={`rounded-full px-4 py-2 text-sm font-bold ${year === y ? "bg-navy-950 text-white" : "bg-mist text-navy-950 hover:bg-slate-200"}`}
            >
              {y === "all" ? "All" : y}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-500">
        {shown.length} video{shown.length === 1 ? "" : "s"}
      </p>
      {shown.length === 0 ? (
        <p className="mt-10 text-center text-slate-500">No video matches that yet.</p>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((v) => (
            <li key={v.key}>
              <div className={`overflow-hidden rounded-2xl bg-black ${v.kind === "file" ? "aspect-[9/16] sm:aspect-video" : "aspect-video"}`}>
                {v.kind === "file" ? (
                  <video src={v.src} poster={v.poster} controls preload="none" playsInline className="size-full object-contain" />
                ) : playing === v.key ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1`}
                    title={v.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="size-full"
                  />
                ) : (
                  <button type="button" onClick={() => setPlaying(v.key)} aria-label={`Play: ${v.title}`} className="group relative size-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={v.poster} alt="" loading="lazy" className="size-full object-cover opacity-90 transition group-hover:opacity-100" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex size-14 items-center justify-center rounded-full bg-red-600 text-2xl text-white shadow-lg transition group-hover:scale-110">▶</span>
                    </span>
                  </button>
                )}
              </div>
              <p className="mt-3 font-semibold text-navy-950">{v.title}</p>
              <p className="text-xs text-slate-500">
                {v.full ? "Full ministration · " : ""}
                {v.theme ? `${v.theme} · ` : ""}
                {v.year ?? "2023–2025"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
