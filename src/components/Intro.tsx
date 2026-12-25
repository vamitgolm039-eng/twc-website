"use client";

import Image from "next/image";
import { type CSSProperties, useEffect, useState } from "react";

// Full-screen opening, shown every time the homepage is opened or refreshed (about 11 seconds, with a Skip button).
// Clicking back to the homepage from another page of the site doesn't replay it. With reduced motion it only fades.
let played = false;
const BEAT = 2.7; // seconds each line stays; raise it to slow the whole opening down
const LENGTH_MS = (BEAT * 3 + 3) * 1000; // three lines, then the logo, then into the site by itself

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
    document.documentElement.style.overflow = "hidden";
    const t = setTimeout(() => close(), LENGTH_MS);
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
    window.dispatchEvent(new Event("twc-intro-done")); // the slideshow waits for this
    document.documentElement.style.overflow = "";
    setState("leaving");
    setTimeout(() => setState("gone"), 1000);
  }

  if (state === "gone") return null;

  return (
      <div
        id="twc-intro"
        onClick={close}
        role="dialog"
        aria-label="Welcome to The Worship Convocation"
        className={`fixed inset-0 z-[100] overflow-hidden bg-ink transition-opacity duration-1000 ${state === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"}`}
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
                ...after(BEAT + k * 0.11),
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
            style={{ animationDelay: `${BEAT * 2 - 0.7}s, ${BEAT * 2}s`, "--part": part } as CSSProperties}
          />
        ))}
        <div className="intro-dim absolute inset-0 bg-ink" style={after(BEAT * 3 - 0.2)} />

        <div className="absolute inset-0 grid place-items-center px-6 text-center">
          {lines.map((line, i) => (
            <p key={line} className="intro-line-out absolute font-serif text-5xl font-semibold text-white sm:text-8xl" style={after((i + 1) * BEAT - 0.5)}>
              <span className="sr-only">{line}</span>
              {/* letters light up one after another */}
              <span aria-hidden="true">
                {line.split(" ").map((word, w, all) => (
                  <span key={word}>
                    {w > 0 && " "}
                    <span className="inline-block whitespace-nowrap">
                      {[...word].map((ch, k) => (
                        <span key={k} className="intro-letter inline-block" style={after(i * BEAT + 0.3 + (all.slice(0, w).join("").length + k) * 0.05)}>
                          {ch}
                        </span>
                      ))}
                    </span>
                  </span>
                ))}
              </span>
            </p>
          ))}
          <div className="intro-brand flex flex-col items-center" style={after(BEAT * 3 + 0.1)}>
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
  );
}
