"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useState } from "react";

// Full-screen opening, played once per visitor (remembered in this browser's localStorage) and over within 3 seconds.
// It has a Skip button, and visitors who ask their device for less motion never see it.
const SEEN = "twc-intro-seen";
let played = false;
const BEAT = 0.45; // seconds between one line and the next
const LOGO = 1.6; // when the lines give way to the logo
const FADE_MS = 400;
const LENGTH_MS = 2900 - FADE_MS; // with the fade: just under 3 seconds in all

const lessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const seenBefore = () => {
  try {
    return localStorage.getItem(SEEN) !== null;
  } catch {
    return false; // storage is blocked in this browser
  }
};
// Runs while the page is still loading, so someone who has seen the opening never gets a flash of it (see globals.css).
const HIDE_EARLY = `try{if(localStorage.getItem("${SEEN}")!==null||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("no-intro")}catch(e){}`;

// The sharpest worship photos we have (about 1000px wide or more).
const shots = [
  "/images/hero/worship-lights.jpg",
  "/images/gallery/journey/stage-lights-wide.jpg",
  "/images/gallery/2025/twc25-142.jpg",
];
const lines = ["One night.", "Many churches.", "One convocation."];
const STRIPS = 6;
const after = (s: number) => ({ animationDelay: `${s.toFixed(2)}s` });

export function Intro() {
  const [state, setState] = useState<"playing" | "leaving" | "gone">(() => (played ? "gone" : "playing"));

  useEffect(() => {
    if (played) return;
    if (seenBefore() || lessMotion()) {
      const now = setTimeout(() => {
        played = true;
        window.dispatchEvent(new Event("twc-intro-done"));
        setState("gone");
      }, 0);
      return () => clearTimeout(now);
    }
    document.documentElement.style.overflow = "hidden";
    // The opening starts as soon as the page is drawn, which on a slow phone is before this code runs: take off the time already played.
    const shown = Number(document.getElementById("twc-intro")?.getAnimations()[0]?.currentTime ?? 0);
    const t = setTimeout(() => close(), Math.max(0, LENGTH_MS - shown));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, []);

  function close() {
    if (played) return;
    played = true;
    try {
      localStorage.setItem(SEEN, "1");
    } catch {
      // storage is blocked in this browser: it will simply play again next time
    }
    window.dispatchEvent(new Event("twc-intro-done")); // the slideshow waits for this
    document.documentElement.style.overflow = "";
    setState("leaving");
    setTimeout(() => setState("gone"), FADE_MS);
  }

  if (state === "gone") return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: HIDE_EARLY }} />
      <div
        id="twc-intro"
        onClick={close}
        role="dialog"
        aria-label="Welcome to The Worship Convocation"
        style={{ animationDelay: `${LENGTH_MS}ms`, animationDuration: `${FADE_MS}ms` }}
        className={`intro-end fixed inset-0 z-[100] overflow-hidden bg-ink transition-opacity duration-400 ${state === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        {/* One night: a single photo, slowly drifting closer */}
        <div className="intro-drift absolute inset-0">
          <Image src={shots[0]} alt="" fill priority sizes="100vw" className="object-cover" />
        </div>

        {/* Many churches: the next photo arrives in separate strips, from above and below, and becomes one picture */}
        {Array.from({ length: STRIPS }, (_, k) => (
          <div
            key={k}
            className="intro-strip absolute inset-0"
            style={
              {
                ...after(BEAT + k * 0.03),
                "--left": `${(k * 100) / STRIPS}%`,
                "--right": `${Math.max(0, 100 - ((k + 1) * 100) / STRIPS - 0.1)}%`, // tiny overlap hides the seams
                "--from": k % 2 ? "100%" : "0%",
                "--to": k % 2 ? "0%" : "100%",
              } as CSSProperties
            }
          >
            {/* zoomed a little so the logo printed in the photo's corner stays out of view */}
            <Image src={shots[1]} alt="" fill loading="eager" sizes="115vw" className="origin-bottom-left scale-[1.17] object-cover" />
          </div>
        ))}

        {/* One convocation: a line of light parts like doors */}
        <div className="intro-doors absolute inset-0" style={after(BEAT * 2)}>
          <Image src={shots[2]} alt="" fill loading="eager" sizes="100vw" className="object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/40 to-ink/90" />
        {["-50vw", "50vw"].map((part) => (
          <div
            key={part}
            className="intro-beam absolute inset-y-0 left-1/2 w-0.5"
            style={{ animationDelay: `${BEAT * 2 - 0.2}s, ${BEAT * 2}s`, "--part": part } as CSSProperties}
          />
        ))}
        <div className="intro-dim absolute inset-0 bg-ink" style={after(LOGO - 0.1)} />

        <div className="absolute inset-0 grid place-items-center px-6 text-center">
          {/* the three lines arrive one under the other, so there is time to read them all */}
          <p className="intro-line-out absolute grid gap-2 font-serif text-5xl leading-none font-semibold text-white sm:gap-4 sm:text-8xl" style={after(LOGO - 0.25)}>
            {lines.map((line, i) => (
              <span key={line} className="intro-letter block" style={after(i * BEAT + 0.05)}>
                {line}
              </span>
            ))}
          </p>
          <div className="intro-brand flex flex-col items-center" style={after(LOGO)}>
            <div className="relative">
              <div className="absolute -inset-6 rounded-full bg-sky-400/30 blur-3xl" aria-hidden="true" />
              <Image src="/images/brand/logo.png" alt="" width={696} height={461} className="relative w-56 sm:w-72" />
            </div>
            <h1 className="mt-6 font-serif text-4xl font-semibold text-white sm:text-6xl">The Worship Convocation</h1>
            <p className="mt-3 font-display text-xs font-bold tracking-[0.35em] text-gold-400 uppercase sm:text-sm">A convocation of worshippers</p>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="absolute top-5 right-5 rounded-full border border-white/30 px-4 py-1.5 font-display text-xs font-bold tracking-widest text-white/80 uppercase hover:bg-white/10"
        >
          Skip
        </button>
      </div>
    </>
  );
}
