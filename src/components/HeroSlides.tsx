"use client";

import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

export type Slide = {
  image: string;
  alt?: string;
  position?: string; // object-position for the photo
  eyebrow?: string;
  title: ReactNode; // the catchy line
  text?: string;
  links: { href: string; label: string; primary?: boolean }[];
  cards?: { href: string; image: string; title: string; label: string }[]; // picture links, e.g. every edition's flyer
  stay?: number; // milliseconds, when a slide needs longer than the others
};

const INTERVAL = 4000; // how long each slide stays (milliseconds)
const FADE = 1000; // the change of picture when the slideshow moves by itself (milliseconds)
const FADE_TAP = 400; // quicker when someone uses the arrows, dots, swipe or keyboard

// Full-screen homepage slideshow (like the board's Zara / Nordstrom references):
// one photo, one catchy line and one way in per slide. It always plays by itself, also after someone uses the
// arrows, dots, swipe or keyboard; only the pause button stops it. With reduced motion it only fades (no zoom or lift).
export function HeroSlides({ slides }: { slides: Slide[] }) {
  // i: the slide showing. prev: the one it covers. back: going back to prev before it was fully covered.
  const [{ i, prev, fade, back }, setNav] = useState({ i: 0, prev: -1, fade: FADE, back: false });
  const changed = useRef(0); // when the last change of slide began
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false); // waits for the opening animation, so visitors start on slide 1
  const start = useRef<number | null>(null);
  const n = slides.length;
  const playing = ready && !paused;
  const stay = slides[i].stay ?? INTERVAL;

  const go = useCallback(
    (to: number, byItself = false) => {
      const next = ((to % n) + n) % n;
      if (next === i) return;
      const now = performance.now();
      setNav({ i: next, prev: i, fade: byItself ? FADE : FADE_TAP, back: next === prev && now - changed.current < fade });
      changed.current = now;
    },
    [n, i, prev, fade],
  );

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
    const t = setTimeout(() => go(i + 1, true), stay);
    return () => clearTimeout(t);
  }, [playing, i, n, go, stay]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="The Worship Convocation"
      className="relative isolate h-[88svh] min-h-[560px] overflow-clip bg-navy-950 text-white"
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
        // The new picture fades in over the old one, which stays solid underneath (globals.css, .slide).
        const state = on ? (back ? "under" : "on") : k === prev ? (back ? "lifting" : "covered") : "off";
        return (
          <div
            key={k}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}`}
            aria-hidden={!on}
            inert={!on}
            data-state={state}
            style={{ "--fade": `${fade}ms` } as CSSProperties}
            className="slide absolute inset-0"
          >
            <Image
              src={s.image}
              alt={s.alt ?? ""}
              fill
              priority={k === 0}
              quality={90}
              sizes="(max-width: 640px) 95vh, max(100vw, 180vh)" // on a tall phone the photo is far wider than the screen
              className={`slide-photo -z-20 object-cover ${s.position ?? "object-center"}`}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/60 via-navy-950/20 to-navy-950/95" />
            {/* a soft shadow behind the words only, so the photo keeps its light */}
            <div className={`absolute inset-0 -z-10 ${s.cards ? "bg-navy-950/45" : "bg-[radial-gradient(60%_55%_at_50%_70%,rgb(6_18_63/0.72),transparent)] sm:bg-[radial-gradient(55%_55%_at_50%_50%,rgb(6_18_63/0.7),transparent)]"}`} />
            <div className="container-x flex h-full flex-col items-center justify-end pb-24 text-center sm:justify-center sm:pb-14">
              {s.eyebrow && <p className="slide-item eyebrow text-white! drop-shadow-md">{s.eyebrow}</p>}
              <h2
                className={`slide-item headline mx-auto max-w-5xl text-white ${s.cards ? "mt-3 text-4xl sm:text-5xl lg:text-6xl" : "mt-5 text-5xl sm:text-[min(6rem,13svh)] lg:text-[min(7.5rem,13svh)] xl:text-[min(8.5rem,13svh)]"}`}
              >
                {s.title}
              </h2>
              {s.text && <p className="slide-item mx-auto mt-6 max-w-xl text-lg text-white/85">{s.text}</p>}
              {s.cards && (
                <ul className="slide-item mt-5 grid w-full max-w-[min(17rem,34svh)] grid-cols-2 gap-2.5 sm:max-w-3xl sm:grid-cols-4 sm:gap-4 lg:max-w-4xl">
                  {s.cards.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} className="group block overflow-hidden rounded-xl bg-navy-950/70 text-left ring-1 ring-white/20 transition hover:-translate-y-1 hover:ring-gold-500">
                        <Image src={c.image} alt={`${c.title} flyer`} width={400} height={500} sizes="(min-width:640px) 220px, 130px" className="aspect-square w-full object-cover object-top sm:aspect-[4/5]" />
                        <span className="block px-2 py-1.5 sm:px-3 sm:py-3">
                          <span className="block text-[11px] font-bold tracking-widest text-gold-400 sm:text-xs">{c.label}</span>
                          <span className="block truncate font-display text-[11px] font-bold text-white sm:text-sm">{c.title}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <div className={`slide-item ${s.cards ? "mt-5" : "mt-8"} flex flex-wrap justify-center gap-3`}>
                {s.links.map((l) => (
                  <Link key={l.href + l.label} href={l.href} className={l.primary ? "btn-primary min-h-13 px-10 text-base" : "btn-outline min-h-13 px-8 text-base"}>
                    {l.label}
                  </Link>
                ))}
              </div>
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
                  style={k === i && playing ? { animationDuration: `${stay}ms` } : undefined}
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
