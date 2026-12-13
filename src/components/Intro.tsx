"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

// Full-screen opening shown on a visitor's first homepage view in a session (about 7 seconds).
// Skipped for returning visits in the same session. With reduced motion it shows a still brand screen.
const KEY = "twc-intro-seen";
const LENGTH_MS = 6200; // goes into the site by itself shortly after the logo appears

// The sharpest worship photos we have (about 1000px wide or more).
const shots = [
  "/images/hero/worship-crowd.jpg",
  "/images/gallery/journey/stage-lights-wide.jpg",
  "/images/gallery/2025/praise-with-handkerchiefs.jpg",
  "/images/gallery/journey/hand-raised-in-worship.jpg",
];
const words = ["One night.", "Many churches.", "One convocation."];

// Runs before the page paints, so people who have already seen the intro never see it flash.
const preCheck = `try{if(localStorage.getItem("${KEY}")){var s=document.createElement("style");s.textContent="#twc-intro{display:none!important}";document.head.appendChild(s)}}catch(e){}`;

export function Intro() {
  const [state, setState] = useState<"playing" | "leaving" | "gone">("playing");

  useEffect(() => {
    const el = document.getElementById("twc-intro");
    if (!el || getComputedStyle(el).display === "none") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reads browser-only state after the page loads
      setState("gone");
      return;
    }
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
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    document.documentElement.style.overflow = "";
    setState("leaving");
    setTimeout(() => setState("gone"), 700);
  }

  if (state === "gone") return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: preCheck }} />
      <div
        id="twc-intro"
        onClick={close}
        role="dialog"
        aria-label="Welcome to The Worship Convocation"
        className={`fixed inset-0 z-[100] overflow-hidden bg-ink transition-opacity duration-700 ${state === "leaving" ? "pointer-events-none opacity-0" : "opacity-100"}`}
      >
        {shots.map((src, i) => (
          <div key={src} className="intro-shot absolute inset-0" style={{ animationDelay: `${i * 1.3}s` }}>
            <Image src={src} alt="" fill priority={i === 0} sizes="100vw" className="object-cover" />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/40 to-ink/90" />
        <div className="intro-dim absolute inset-0 bg-ink" />

        <div className="absolute inset-0 grid place-items-center px-6 text-center">
          {words.map((w, i) => (
            <p
              key={w}
              className="intro-word absolute font-serif text-5xl font-semibold text-white sm:text-7xl"
              style={{ animationDelay: `${0.3 + i * 1.3}s` }}
            >
              {w}
            </p>
          ))}
          <div className="intro-brand flex flex-col items-center">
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
