"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { AlbumChapter, AlbumTile } from "@/data/albums";
import { useLightbox } from "@/components/GalleryGrid";

const span = (t: AlbumTile) => (t.size === "full" ? "col-span-2 md:col-span-4 md:row-span-2" : t.size === "big" ? "col-span-2 row-span-2" : t.size === "wide" ? "col-span-2" : "");

/**
 * A convocation's album: one chapter per minister, photos and videos together in a mosaic.
 * The bar of names follows the reader down the page; tapping any tile opens it full screen.
 */
export function AlbumView({ chapters, accent }: { chapters: AlbumChapter[]; accent: string }) {
  const tiles = chapters.flatMap((c) => c.tiles);
  const { open, lightbox } = useLightbox(tiles);
  const [active, setActive] = useState(chapters[0]?.id);
  const bar = useRef<HTMLUListElement>(null);

  // Light up the name of the chapter being looked at.
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-30% 0px -65% 0px" });
    chapters.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, [chapters]);

  // Keep that name in view inside the bar (moves the bar only, never the page).
  useEffect(() => {
    const ul = bar.current;
    const a = ul?.querySelector<HTMLElement>(`[data-chapter="${active}"]`);
    if (ul && a) ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <div className="bg-navy-950 text-white" style={{ "--album": accent } as React.CSSProperties}>
      <nav aria-label="Album chapters" className="sticky top-16 z-30 border-y border-white/10 bg-navy-950/95 backdrop-blur lg:top-20">
        <ul ref={bar} className="container-x relative flex gap-1 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chapters.map((c) => (
            <li key={c.id} className="shrink-0">
              <a
                href={`#${c.id}`}
                data-chapter={c.id}
                aria-current={active === c.id ? "true" : undefined}
                className={`block rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${active === c.id ? "bg-(--album) text-navy-950" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
              >
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="px-2 pb-20 sm:px-4 lg:px-6">
        {chapters.map((c) => (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-name`} className="mx-auto max-w-[96rem] scroll-mt-32 pt-16 sm:pt-24 lg:scroll-mt-36">
            <header className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-2 px-2 sm:mb-8">
              <div>
                <h2 id={`${c.id}-name`} className="text-4xl text-white! italic sm:text-6xl lg:text-7xl">{c.name}</h2>
                {c.line && <p className="mt-3 text-lg text-white/75">{c.line}</p>}
              </div>
            </header>
            <ul className="grid grid-flow-row-dense auto-rows-[calc((100vw-1.5rem)/2*1.4)] grid-cols-2 gap-2 md:auto-rows-[min(calc((100vw-3.5rem)/4*1.35),31rem)] md:grid-cols-4 lg:gap-3">
              {c.tiles.map((t) => (
                <li key={t.src} className={`album-rise ${span(t)}`}>
                  <Tile tile={t} onOpen={() => open(t)} />
                </li>
              ))}
              {c.verse && (
                <li className="smoke col-span-2 flex flex-col justify-center overflow-hidden rounded-xl p-6 sm:p-10">
                  <p className="accent text-3xl leading-tight text-balance text-white lg:text-4xl xl:text-5xl">{c.verse.text}</p>
                  <p className="mt-4 font-semibold text-(--album)">{c.verse.from}</p>
                </li>
              )}
            </ul>
          </section>
        ))}
      </div>
      {lightbox}
    </div>
  );
}

/** How large the browser should fetch a photo. A landscape photo cut to an upright tile is shown twice as wide as the tile. */
const photoSizes = (t: AlbumTile) => {
  const cut = t.w > t.h && t.size !== "wide" && t.size !== "full";
  if (t.size === "full") return "(min-width:1536px) 1536px, 100vw";
  if (t.size === "big") return cut ? "(min-width:1536px) 1520px, (min-width:768px) 100vw, 200vw" : "(min-width:1536px) 760px, (min-width:768px) 50vw, 100vw";
  if (t.size === "wide") return "(min-width:1536px) 760px, (min-width:768px) 50vw, 100vw";
  return cut ? "(min-width:1536px) 760px, (min-width:768px) 50vw, 100vw" : "(min-width:1536px) 380px, (min-width:768px) 25vw, 50vw";
};

/** One photo or video. Resting the mouse on a video plays it silently. */
function Tile({ tile, onOpen }: { tile: AlbumTile; onOpen: () => void }) {
  const [preview, setPreview] = useState(false);
  const video = tile.type !== "image"; // our own clip, or one on YouTube
  const own = tile.type === "video";
  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => own && setPreview(true)}
      onMouseLeave={() => setPreview(false)}
      aria-label={`${video ? "Play video" : "Open photo"}: ${tile.alt}`}
      className="group relative block size-full overflow-hidden rounded-xl bg-white/5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
    >
      <Image
        src={own ? tile.poster! : tile.src}
        alt=""
        fill
        quality={85}
        sizes={photoSizes(tile)}
        style={{ objectPosition: tile.focus ?? (tile.size === "wide" || tile.size === "full" ? "50% 50%" : "50% 25%") }}
        className="object-cover transition duration-700 group-hover:scale-[1.03]"
      />
      {preview && <video src={tile.src} muted loop playsInline autoPlay className="absolute inset-0 size-full object-cover" aria-hidden="true" />}
      {video && (
        <>
          <span className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-transparent to-transparent" />
          <span className={`absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-white text-navy-950 transition-opacity ${preview ? "opacity-0" : ""}`}>
            <svg viewBox="0 0 24 24" className="ml-0.5 size-5 fill-current" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          </span>
          <span className="absolute inset-x-3 bottom-3 line-clamp-3 text-left text-sm leading-snug font-semibold text-white sm:inset-x-4 sm:bottom-4">{tile.alt}</span>
        </>
      )}
    </button>
  );
}
