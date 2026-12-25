"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Moment = [id: string, w: number, h: number]; // id = "24-182": year and photo number
type Year = { id: string; label: string };

const thumb = (id: string) => `/images/moments/t/${id}.webp`;
const full = (id: string) => `/images/moments/f/${id}.webp`;

/** "Find yourself": every photo as a small tile. Each one has its own link, so it can be sent to a friend. */
export function MomentsWall({ moments, years }: { moments: Moment[]; years: Year[] }) {
  const [year, setYear] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);

  const list = year === "all" ? moments : moments.filter((m) => m[0].startsWith(`${year}-`));
  const at = list.findIndex((m) => m[0] === open);
  const now = at < 0 ? null : list[at];
  const labelOf = (id: string) => years.find((y) => y.id === id.slice(0, 2))?.label ?? "TWC";

  // A shared link (/moments#24-182) opens that photo.
  useEffect(() => {
    const read = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (moments.some((m) => m[0] === id)) {
        setYear("all");
        setOpen(id);
      }
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [moments]);

  const show = useCallback((id: string | null) => {
    setCopied(false);
    setOpen(id);
    history.replaceState(null, "", id ? `#${id}` : window.location.pathname);
  }, []);
  const step = (d: number) => at >= 0 && show(list[(at + d + list.length) % list.length][0]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (now && !d.open) d.showModal();
    if (!now && d.open) d.close();
    document.body.style.overflow = now ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [now]);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) return await navigator.share({ title: "The Worship Convocation", text: "Look who I found at TWC!", url });
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* the visitor closed the share menu */
    }
  };

  return (
    <div>
      <div role="group" aria-label="Filter by year" className="sticky top-16 z-20 -mx-4 mb-6 flex gap-2 overflow-x-auto bg-white/95 px-4 py-3 backdrop-blur">
        {[{ id: "all", label: "Every year" }, ...years].map((y) => (
          <button
            key={y.id}
            type="button"
            aria-pressed={year === y.id}
            onClick={() => setYear(y.id)}
            className={`min-h-11 shrink-0 rounded-full border-2 px-4 text-sm font-bold transition-colors ${year === y.id ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 text-navy-900 hover:border-navy-900"}`}
          >
            {y.label}
          </button>
        ))}
        <button type="button" onClick={() => show(list[Math.floor(Math.random() * list.length)][0])} className="btn-gold shrink-0">
          Surprise me
        </button>
      </div>

      <ul className="grid grid-cols-3 gap-1 sm:grid-cols-5 lg:grid-cols-8">
        {list.map(([id], i) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => show(id)}
              aria-label={`Open photo ${i + 1} of ${list.length}, ${labelOf(id)}`}
              className="group relative block aspect-[3/2] w-full overflow-hidden bg-navy-900 hover:z-10 focus-visible:z-10 focus-visible:outline-3 focus-visible:outline-sky-400"
            >
              {/* Already the right size, so it skips the image optimiser. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(id)} alt="" width={540} height={360} loading="lazy" decoding="async" className="size-full object-cover transition duration-300 group-hover:brightness-125 motion-safe:group-hover:scale-110" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label="Photo"
        onClose={() => show(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink text-white backdrop:bg-ink"
      >
        {now && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-3">
              <p className="px-2 text-sm font-semibold text-white/85">{labelOf(now[0])}</p>
              <button type="button" onClick={() => show(null)} className="btn bg-white/10 hover:bg-white/20">Close</button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center" onClick={(e) => e.target === e.currentTarget && show(null)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={now[0]} src={full(now[0])} alt={`A moment from ${labelOf(now[0])}`} width={now[1]} height={now[2]} className="max-h-full w-auto max-w-full object-contain" />
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 p-4">
              <button type="button" onClick={() => step(-1)} className="btn bg-white/10 hover:bg-white/20">Previous</button>
              <a href={full(now[0])} download={`TWC-${now[0]}.webp`} className="btn-gold">Save photo</a>
              <button type="button" onClick={share} className="btn-primary">{copied ? "Link copied" : "Send to a friend"}</button>
              <button type="button" onClick={() => step(1)} className="btn bg-white/10 hover:bg-white/20">Next</button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
