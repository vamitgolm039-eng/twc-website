"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Scroll story: starts inside one photo, pulls back until hundreds of real TWC photos form one worshipper.
// The pictures are made by scripts/build-moments.mjs (48x48 photos, the opening photo in the middle).
const GRID = 48;
const CORE = 15; // the sharper middle block
const NEAR = 5; // the photos right around the opening one, sharper still
const FOCUS = { x: 24.5 / GRID, y: 24.5 / GRID }; // middle of the opening photo
const PATH = "/images/moments/";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function EveryFace() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [still, setStill] = useState(false); // device asks for less motion: fade instead of zoom

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setStill(m.matches);
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    const el = section.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const lines = el.querySelectorAll<HTMLElement>("[data-line]");
    const img: Record<string, HTMLImageElement> = {};
    let raf = 0;
    let started = false;

    const ready = (k: string) => img[k]?.complete && img[k].naturalWidth > 0;

    const draw = () => {
      raf = 0;
      const vw = cv.clientWidth;
      const fullH = cv.clientHeight;
      const head = document.querySelector("header")?.offsetHeight ?? 0; // the menu bar covers the top
      const vh = fullH - head;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      if (cv.width !== Math.round(vw * dpr) || cv.height !== Math.round(fullH * dpr)) {
        cv.width = Math.round(vw * dpr);
        cv.height = Math.round(fullH * dpr);
      }
      const box = el.getBoundingClientRect();
      const p = clamp(-box.top / Math.max(1, box.height - fullH));

      // Wall width on screen: one photo fills the screen at first, the whole wall fills it at the end.
      const cover = Math.max(vw, vh * 1.5);
      const zoom = smooth(ramp(p, 0.1, 0.82));
      const w = cover * Math.pow(GRID, 1 - (still ? 1 : zoom));
      const h = w / 1.5;
      // Drift from the opening photo to the worshipper (a little right of centre on tall phones).
      const drift = (w0: number) => (1 / w0 - 1 / (cover * GRID)) / (1 / cover - 1 / (cover * GRID));
      const end = { x: vw < vh ? 0.59 : 0.5, y: 0.42 };
      const t = drift(w);
      const cx = clamp(FOCUS.x + (end.x - FOCUS.x) * t, vw / 2 / w, 1 - vw / 2 / w);
      const cy = clamp(FOCUS.y + (end.y - FOCUS.y) * t, vh / 2 / h, 1 - vh / 2 / h);
      const left = vw / 2 - cx * w;
      const top = head + vh / 2 - cy * h;

      const put = (k: string, x: number, y: number, ww: number, hh: number, a: number) => {
        if (a <= 0 || !ready(k)) return;
        ctx.globalAlpha = a;
        ctx.drawImage(img[k], x, y, ww, hh);
      };

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingQuality = "high";
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#06123f";
      ctx.fillRect(0, 0, vw, fullH);
      put("wall", left, top, w, h, 1);
      if (still) {
        put("master", left, top, w, h, 0.4);
        put("start", left, top, w, h, 1 - smooth(ramp(p, 0.25, 0.6)));
      } else {
        const cell = w / GRID;
        const cellH = h / GRID;
        const off = (CORE - 1) / 2;
        const bw = cell * CORE;
        put("core", left + (24 - off) * cell, top + (24 - off) * cellH, bw, cellH * CORE, smooth(ramp(bw / cover, 1.15, 2)));
        const n = (NEAR - 1) / 2;
        put("near", left + (24 - n) * cell, top + (24 - n) * cellH, cell * NEAR, cellH * NEAR, smooth(ramp((cell * NEAR) / cover, 0.35, 0.6)));
        put("start", left + 24 * cell, top + 24 * cellH, cell, cellH, smooth(ramp(cell / cover, 0.05, 0.16)));
        put("master", left, top, w, h, 0.42 * smooth(ramp(p, 0.62, 0.88)));
      }

      const show = [1 - ramp(p, 0.1, 0.2), ramp(p, 0.3, 0.38) * (1 - ramp(p, 0.55, 0.63)), ramp(p, 0.8, 0.9)];
      lines.forEach((d, k) => {
        d.style.opacity = String(show[k]);
        d.style.transform = still ? "" : `translateY(${(1 - show[k]) * 24}px)`;
        d.inert = show[k] < 0.5;
      });
    };

    const ask = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    // Pictures are only fetched when the section is getting close.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started) return;
        started = true;
        // Large screens get larger pictures; a phone could run out of memory with them.
        const big = Math.max(cv.clientWidth, cv.clientHeight) >= 1200 && cv.clientWidth > cv.clientHeight;
        for (const k of ["start", "near", "core", "wall", "master"]) {
          img[k] = new Image();
          img[k].onload = ask;
          img[k].src = `${PATH}${k}${big && (k === "wall" || k === "core") ? "-large" : ""}.avif`;
        }
      },
      { rootMargin: "120% 0px" },
    );
    near.observe(el);
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    ask();
    return () => {
      near.disconnect();
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      cancelAnimationFrame(raf);
    };
  }, [still]);

  return (
    <section ref={section} aria-label="Every face, one voice" className={`relative bg-navy-950 text-white ${still ? "h-[220vh]" : "h-[380vh]"}`}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={canvas} className="absolute inset-0 size-full" role="img" aria-label="Photos from The Worship Convocation, together forming one worshipper with a hand raised" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/15 to-transparent" />
        <div data-line className="container-x absolute inset-x-0 bottom-20 text-center sm:bottom-24">
          <h2 className="headline text-5xl text-white sm:text-7xl">
            It starts with <span className="accent text-gold-400">one.</span>
          </h2>
          <p className="mt-5 text-sm font-semibold text-white/80">Keep scrolling</p>
        </div>
        <div data-line style={{ opacity: 0 }} className="container-x absolute inset-x-0 bottom-20 text-center sm:bottom-24">
          <p className="headline text-5xl text-white sm:text-7xl">
            Then <span className="accent text-sky-300">another.</span>
          </p>
        </div>
        <div data-line style={{ opacity: 0 }} className="container-x absolute inset-x-0 bottom-14 text-center sm:bottom-16">
          <p className="headline text-5xl text-white sm:text-7xl">
            Every face. <span className="accent whitespace-nowrap text-gold-400">One voice.</span>
          </p>
          <p className="mx-auto mt-4 max-w-md text-white/85">This picture is made of real photos from TWC. Were you there?</p>
          <Link href="/moments" className="btn-primary mt-6 px-8">
            Find yourself
          </Link>
        </div>
      </div>
    </section>
  );
}
