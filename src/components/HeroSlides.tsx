"use client";

import Image from "next/image";
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

export type Slide = {
  image: string;
  alt?: string;
  position?: string; // object-position for the photo
  eyebrow?: string;
  title: ReactNode; // the catchy line
  text?: string;
  links: { href: string; label: string; primary?: boolean }[];
  chips?: { href: string; label: string }[]; // small extra links, e.g. each past edition
};

const INTERVAL = 4000; // how long each slide stays (milliseconds)

// Full-screen homepage slideshow (like the board's Zara / Nordstrom references):
// one photo, one catchy line and one way in per slide. It always plays by itself, also after someone uses the
// arrows, dots, swipe or keyboard; only the pause button stops it. With reduced motion it only fades (no zoom or lift).
export function HeroSlides({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false); // waits for the opening animation, so visitors start on slide 1
  const start = useRef<number | null>(null);
  const n = slides.length;
  const playing = ready && !paused;

  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n]);

  useEffect(() => {
    const start = () => setReady(true);
    window.addEventListener("twc-intro-done", start);
    const t = document.getElementById("twc-intro") ? undefined : setTimeout(start, 0);
    return () => {
      clearTimeout(t);
      window.removeEventListener("twc-intro-done", start);
    };
  }, []);

  useEffect(() => {
    if (!playing || n < 2) return;
    const t = setTimeout(() => go(i + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [playing, i, n, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="The Worship Convocation"
      className="relative isolate h-[88svh] min-h-[560px] overflow-hidden bg-navy-950 text-white"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1);
        if (e.key === "ArrowLeft") go(i - 1);
      }}
      onPointerDown={(e) => (start.current = e.clientX)}
      onPointerUp={(e) => {
        if (start.current === null) return;
        const dx = e.clientX - start.current;
        start.current = null;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      {slides.map((s, k) => {
        const on = k === i;
        return (
          <div
            key={k}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}`}
            aria-hidden={!on}
            inert={!on}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${on ? "z-10 opacity-100" : "z-0 opacity-0"}`}
          >
            <Image
              src={s.image}
              alt={s.alt ?? ""}
              fill
              priority={k === 0}
              sizes="100vw"
              className={`-z-20 object-cover transition-transform duration-[5000ms] ease-out motion-reduce:transition-none ${s.position ?? "object-center"} ${on ? "scale-105" : "scale-100"}`}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/45 via-navy-950/40 to-navy-950/90" />
            <div className="container-x flex h-full flex-col items-center justify-end pb-24 text-center sm:justify-center sm:pb-0">
              {s.eyebrow && <p className={`eyebrow transition-all duration-700 motion-reduce:translate-y-0 ${on ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>{s.eyebrow}</p>}
              <h2
                className={`headline mx-auto mt-5 max-w-5xl text-5xl text-white transition-all duration-700 sm:text-7xl lg:text-[6.5rem] ${
                  on ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                }`}
              >
                {s.title}
              </h2>
              {s.text && <p className={`mx-auto mt-6 max-w-xl text-lg text-white/85 transition-all duration-700 ${on ? "opacity-100" : "opacity-0"}`}>{s.text}</p>}
              <div className={`mt-8 flex flex-wrap justify-center gap-3 transition-all duration-700 ${on ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}>
                {s.links.map((l) => (
                  <Link key={l.href + l.label} href={l.href} className={l.primary ? "btn-primary px-8" : "btn-outline"}>
                    {l.label}
                  </Link>
                ))}
              </div>
              {s.chips && (
                <div className={`mt-5 flex flex-wrap justify-center gap-2 transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0"}`}>
                  {s.chips.map((c) => (
                    <Link key={c.href} href={c.href} className="rounded-full border border-white/25 px-3 py-1 text-sm font-semibold text-white/85 hover:bg-white hover:text-navy-950">
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}

      {n > 1 && (
        <>
          <button type="button" aria-label="Previous slide" onClick={() => go(i - 1)} className="absolute top-1/2 left-3 z-20 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-navy-950/30 text-2xl backdrop-blur transition hover:bg-white hover:text-navy-950 sm:flex">
            ‹
          </button>
          <button type="button" aria-label="Next slide" onClick={() => go(i + 1)} className="absolute top-1/2 right-3 z-20 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-navy-950/30 text-2xl backdrop-blur transition hover:bg-white hover:text-navy-950 sm:flex">
            ›
          </button>
          <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
            {slides.map((_, k) => (
              <button
                key={k}
                type="button"
                aria-label={`Go to slide ${k + 1}`}
                aria-current={k === i}
                onClick={() => go(k)}
                className="relative h-1.5 w-10 overflow-hidden rounded-full bg-white/30"
              >
                {/* progress bar fills while a slide waits, like a story */}
                <span
                  key={`${i}-${playing}`}
                  className={`absolute inset-y-0 left-0 rounded-full bg-white ${k < i ? "w-full" : k === i ? (playing ? "w-full slide-progress" : "w-full") : "w-0"}`}
                  style={k === i && playing ? { animationDuration: `${INTERVAL}ms` } : undefined}
                />
              </button>
            ))}
            <button
              type="button"
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setPaused((p) => !p)}
              className="ml-1 flex size-8 items-center justify-center rounded-full text-white/70 hover:bg-white/15 hover:text-white"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="currentColor" aria-hidden="true">
                <path d={paused ? "M6 4l10 6-10 6z" : "M5 4h3v12H5zM12 4h3v12h-3z"} />
              </svg>
            </button>
          </div>
        </>
      )}
    </section>
  );
}
