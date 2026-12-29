"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useState } from "react";

export type HeroPhoto = { image: string; position?: string }; // position: which part of the photo to keep

const INTERVAL = 5000; // how long each photo stays (milliseconds)

/** The first screen of the homepage. The photos change by themselves; the words and buttons (children) never move,
    so a first-time visitor has time to read what TWC is and choose where to go. */
export function HeroSlides({ photos, children }: { photos: HeroPhoto[]; children: ReactNode }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = photos.length;

  useEffect(() => {
    if (paused || n < 2) return;
    const t = setTimeout(() => setI((i + 1) % n), INTERVAL);
    return () => clearTimeout(t);
  }, [i, n, paused]);

  return (
    <section aria-label="Welcome" className="relative isolate flex min-h-[max(33rem,80svh)] items-end overflow-clip bg-navy-950 text-white">
      {photos.map((p, k) => (
        <Image
          key={p.image}
          src={p.image}
          alt=""
          fill
          priority={k === 0}
          sizes="100vw"
          className={`-z-20 object-cover transition-[opacity,scale] duration-[1200ms,6000ms] ease-out motion-reduce:scale-100 ${p.position ?? "object-center"} ${k === i ? "scale-105 opacity-100" : "scale-100 opacity-0"}`}
        />
      ))}
      {/* dark at the foot and on the left, where the words are; the photo stays bright at the top right */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/60 via-navy-950/20 to-transparent" />

      <div className="container-x pt-28 pb-12 sm:pb-16">{children}</div>

      {n > 1 && (
        <button
          type="button"
          aria-label={paused ? "Play the changing photos" : "Pause the changing photos"}
          onClick={() => setPaused((p) => !p)}
          className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-navy-950/40 text-white/80 hover:bg-white/15 hover:text-white sm:top-5 sm:right-5"
        >
          <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M6 4l10 6-10 6z" : "M5 4h3v12H5zM12 4h3v12h-3z"} />
          </svg>
        </button>
      )}
    </section>
  );
}
