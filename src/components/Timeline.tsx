"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type TimelineStep = {
  key: string;
  eyebrow: string; // e.g. "01 · 2023 · 1st convocation"
  title: string; // the theme
  sub?: string; // scripture / tagline
  body?: string;
  meta?: string; // venue, ministers…
  image: string;
  alt: string;
  href?: string;
  linkLabel?: string;
};

// A story told in order: a thin line runs down the left, fills in as you scroll,
// and each step fades up into place when it reaches the screen (as on the board's reference site).
export function Timeline({ steps, tone = "light" }: { steps: TimelineStep[]; tone?: "light" | "dark" }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [progress, setProgress] = useState(0);
  const [shown, setShown] = useState<Set<string>>(new Set());

  // Fill the line as the list passes the middle of the screen.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const mid = window.innerHeight * 0.6;
      setProgress(Math.min(1, Math.max(0, (mid - r.top) / r.height)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Reveal each step once it comes into view.
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const add = entries.filter((e) => e.isIntersecting).map((e) => (e.target as HTMLElement).dataset.key!);
        if (add.length) setShown((s) => new Set([...s, ...add]));
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.15 },
    );
    el.querySelectorAll("[data-key]").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, [steps]);

  const dark = tone === "dark";
  return (
    <ol ref={listRef} className="relative space-y-16 ps-8 sm:space-y-24 sm:ps-12">
      {/* the line, and the part already travelled */}
      <span aria-hidden="true" className={`absolute top-2 bottom-0 left-0 w-px ${dark ? "bg-white/15" : "bg-sky-200"}`} />
      <span
        aria-hidden="true"
        className="absolute top-2 left-0 w-px origin-top bg-royal-600 transition-transform duration-150 ease-out"
        style={{ height: "calc(100% - 0.5rem)", transform: `scaleY(${progress})` }}
      />
      {steps.map((s) => {
        const on = shown.has(s.key);
        return (
          <li key={s.key} data-key={s.key} className="relative">
            <span
              aria-hidden="true"
              className={`absolute top-1.5 -left-8 size-3.5 -translate-x-1/2 rounded-full ring-4 transition-colors duration-500 sm:-left-12 ${
                on ? "bg-royal-600" : dark ? "bg-white/30" : "bg-sky-200"
              } ${dark ? "ring-navy-950" : "ring-white"}`}
            />
            <div
              className={`grid items-center gap-8 transition-all duration-700 ease-out motion-reduce:transition-none lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 ${
                on ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
              }`}
            >
              <div>
                <p className={`font-display text-sm font-bold tracking-[0.2em] uppercase ${dark ? "text-sky-300" : "text-royal-600"}`}>{s.eyebrow}</p>
                <h3 className={`mt-3 text-4xl sm:text-5xl ${dark ? "text-white" : "text-navy-950"}`}>
                  <span className="accent">{s.title}</span>
                </h3>
                {s.sub && <p className="mt-2 font-display font-bold text-sky-500">{s.sub}</p>}
                {s.body && <p className={`mt-5 text-lg leading-relaxed ${dark ? "text-white/85" : "text-slate-700"}`}>{s.body}</p>}
                {s.meta && <p className={`mt-3 text-sm ${dark ? "text-white/60" : "text-slate-500"}`}>{s.meta}</p>}
                {s.href && (
                  <Link href={s.href} className="btn-ghost mt-6">
                    {s.linkLabel ?? "Read more"}
                  </Link>
                )}
              </div>
              <div className="flex justify-center">
                <div className={`w-full max-w-sm rounded-3xl outline-offset-[14px] sm:outline-offset-[20px] ${dark ? "outline-white/20" : "outline-sky-200"} outline`}>
                  <Image src={s.image} alt={s.alt} width={1200} height={1500} sizes="(min-width:1024px) 28vw, 80vw" className="aspect-[4/5] w-full rounded-3xl object-cover object-top shadow-xl" />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
