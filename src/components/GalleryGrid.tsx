"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GalleryItem } from "@/data/gallery";

const isVideo = (i: GalleryItem) => i.type !== "image";
const cover = (i: GalleryItem) => (i.type === "video" ? i.poster! : i.src);

type Tag = { id: GalleryItem["tag"] | "all"; label: string };
type Group = { id: string; label?: string; photos: GalleryItem[]; videos: GalleryItem[] };

/**
 * Gallery: photos sit in neat, even rows (like a photo album), videos get their own row of cards.
 * Photos are never blown up beyond what their file can show, so they stay sharp.
 */
export function GalleryGrid({
  items,
  tags,
  initialTag = "all",
  layout = "album",
}: {
  items: GalleryItem[];
  tags?: Tag[];
  initialTag?: Tag["id"];
  layout?: "album" | "strip" | "row";
}) {
  const [tag, setTag] = useState<Tag["id"]>(initialTag);
  const [kind, setKind] = useState<"all" | "photos" | "videos">("all");
  const [open, setOpen] = useState<number | null>(null);

  const byTag = useMemo(() => (tag === "all" ? items : items.filter((i) => i.tag === tag)), [items, tag]);

  // Sections: one per edition when showing everything, otherwise just one.
  const groups = useMemo<Group[]>(() => {
    const pick = (list: GalleryItem[]) => ({
      photos: kind === "videos" ? [] : list.filter((i) => !isVideo(i)),
      videos: kind === "photos" ? [] : list.filter(isVideo),
    });
    if (tags && tag === "all") {
      return tags
        .filter((t) => t.id !== "all")
        .map((t) => ({ id: t.id, label: t.label, ...pick(items.filter((i) => i.tag === t.id)) }))
        .filter((g) => g.photos.length + g.videos.length > 0);
    }
    const g = { id: String(tag), ...pick(byTag) };
    return g.photos.length + g.videos.length ? [g] : [];
  }, [items, tags, tag, kind, byTag]);

  // The order the lightbox steps through: exactly the order on screen.
  const ordered = useMemo(() => groups.flatMap((g) => [...g.photos, ...g.videos]), [groups]);
  const indexOf = useMemo(() => new Map(ordered.map((it, i) => [it, i])), [ordered]);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + ordered.length) % ordered.length)), [ordered.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, step]);

  const current = open === null ? null : ordered[open];
  const openItem = (it: GalleryItem) => setOpen(indexOf.get(it) ?? null);

  if (layout !== "album") {
    const row = layout === "row"; // "row": an even grid of a few videos; "strip": swipe sideways
    return (
      <>
        <ul className={row ? "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" : "-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0"}>
          {items.map((it) => (
            <li key={it.src} className={row ? "" : "w-40 shrink-0 snap-start sm:w-48"}>
              <VideoCard item={it} onOpen={() => setOpen(items.indexOf(it))} />
            </li>
          ))}
        </ul>
        {open !== null && items[open] && (
          <Lightbox item={items[open]} index={open} total={items.length} onClose={close} onStep={(d) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length))} />
        )}
      </>
    );
  }

  const photoCount = byTag.filter((i) => !isVideo(i)).length;
  const videoCount = byTag.length - photoCount;

  return (
    <div>
      {tags && (
        <div role="group" aria-label="Filter by edition" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
          {tags.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tag === t.id}
              onClick={() => setTag(t.id)}
              className={`shrink-0 rounded-full border-2 px-4 py-2 text-sm font-bold transition-colors ${
                tag === t.id ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 text-navy-900 hover:border-navy-900"
              }`}
            >
              {t.label}
              <span className="ml-1.5 opacity-60">{t.id === "all" ? items.length : items.filter((i) => i.tag === t.id).length}</span>
            </button>
          ))}
        </div>
      )}
      {(tags || (photoCount > 0 && videoCount > 0)) && (
        <div role="group" aria-label="Show photos or videos" className="mb-10 inline-flex rounded-full bg-mist p-1">
          {(
            [
              ["all", "Everything"],
              ["photos", `Photos ${photoCount}`],
              ["videos", `Videos ${videoCount}`],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${kind === k ? "bg-white text-navy-950 shadow-sm" : "text-slate-500 hover:text-navy-950"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {groups.length === 0 && <p className="rounded-2xl bg-mist p-6 text-slate-600">Nothing here yet.</p>}

      <div className="grid gap-16">
        {groups.map((g) => (
          <section key={g.id} aria-label={g.label}>
            {g.label && (
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-slate-200 pb-3">
                <h3 className="text-2xl font-black text-navy-950">{g.label}</h3>
                <p className="text-sm font-semibold text-slate-500">
                  {[g.photos.length && `${g.photos.length} photo${g.photos.length === 1 ? "" : "s"}`, g.videos.length && `${g.videos.length} video${g.videos.length === 1 ? "" : "s"}`]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            )}

            {g.photos.length > 0 && (
              // Even rows: every photo in a row has the same height, widths follow each photo's shape.
              <ul className="flex flex-wrap gap-2 [--row:130px] after:grow-[999] after:content-[''] sm:gap-3 sm:[--row:170px] lg:[--row:200px]">
                {g.photos.map((it) => {
                  const r = it.w / it.h;
                  return (
                    <li key={it.src} className="relative" style={{ flexGrow: r * 100, flexBasis: `calc(var(--row) * ${r})`, maxWidth: `calc(var(--row) * ${r * 1.6})` }}>
                      <button
                        type="button"
                        onClick={() => openItem(it)}
                        className="group relative block w-full overflow-hidden rounded-xl bg-navy-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                        style={{ aspectRatio: `${it.w} / ${it.h}` }}
                        aria-label={`Open photo: ${it.alt}`}
                      >
                        <Image
                          src={it.src}
                          alt={it.alt}
                          fill
                          quality={85}
                          sizes="(min-width:1024px) 22vw, (min-width:640px) 30vw, 50vw"
                          className="object-cover transition duration-500 group-hover:scale-[1.04] group-hover:brightness-110"
                        />
                        <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-navy-950/85 to-transparent px-3 pt-6 pb-2 text-left text-xs font-semibold text-white transition-transform duration-300 group-hover:translate-y-0 sm:text-sm">
                          {it.alt}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {g.videos.length > 0 && (
              <div className={g.photos.length ? "mt-10" : ""}>
                {g.photos.length > 0 && <p className="eyebrow mb-4 text-royal-700!">Videos</p>}
                <VideoGrid videos={g.videos} onOpen={openItem} />
              </div>
            )}
          </section>
        ))}
      </div>

      {current && open !== null && <Lightbox item={current} index={open} total={ordered.length} onClose={close} onStep={step} />}
    </div>
  );
}

const FIRST_VIDEOS = 12;

function VideoGrid({ videos, onOpen }: { videos: GalleryItem[]; onOpen: (it: GalleryItem) => void }) {
  const [all, setAll] = useState(false);
  const allTall = videos.filter((v) => v.h >= v.w);
  const tall = all ? allTall : allTall.slice(0, FIRST_VIDEOS);
  const wide = videos.filter((v) => v.w > v.h);
  return (
    <div className="grid gap-6">
      {wide.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wide.map((v) => (
            <li key={v.src}>
              <VideoCard item={v} onOpen={() => onOpen(v)} />
            </li>
          ))}
        </ul>
      )}
      {tall.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {tall.map((v) => (
            <li key={v.src}>
              <VideoCard item={v} onOpen={() => onOpen(v)} />
            </li>
          ))}
        </ul>
      )}
      {allTall.length > FIRST_VIDEOS && (
        <div className="text-center">
          <button type="button" onClick={() => setAll((a) => !a)} className="btn-ghost">
            {all ? "Show fewer videos" : `Show all ${allTall.length} videos`}
          </button>
        </div>
      )}
    </div>
  );
}

/** A video card. On a computer, resting the mouse on one of our own videos plays a silent preview. */
function VideoCard({ item, onOpen }: { item: GalleryItem; onOpen: () => void }) {
  const [preview, setPreview] = useState(false);
  const wide = item.w > item.h;
  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => item.type === "video" && setPreview(true)}
      onMouseLeave={() => setPreview(false)}
      className={`group relative block w-full overflow-hidden rounded-2xl bg-navy-950 shadow-md ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
        wide ? "aspect-video" : "aspect-[9/16]"
      }`}
      aria-label={`Play video: ${item.alt}`}
    >
      <Image src={cover(item)} alt="" fill quality={85} sizes={wide ? "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" : "(min-width:1280px) 16vw, (min-width:768px) 25vw, 50vw"} className="object-cover transition duration-500 group-hover:scale-[1.03]" />
      {preview && <video src={item.src} muted loop playsInline autoPlay preload="none" className="absolute inset-0 size-full object-cover" aria-hidden="true" />}
      <span className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/10 to-transparent" />
      <span className="absolute top-2.5 left-2.5 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-sm">
        {item.type === "youtube" ? "YouTube" : "Video"}
      </span>
      <span className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${preview ? "opacity-0" : ""}`}>
        <span className="flex size-12 items-center justify-center rounded-full bg-white/90 text-navy-950 shadow-lg transition-transform duration-300 group-hover:scale-110 sm:size-14">
          <svg viewBox="0 0 24 24" className="ml-1 size-6 fill-current" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-0 px-3 pb-3 text-left">
        <span className="line-clamp-2 text-xs leading-snug font-semibold text-white sm:text-sm">{item.alt}</span>
      </span>
    </button>
  );
}

/** Full-screen viewer for any list of items: arrows, swipe and Escape all work. */
export function useLightbox<T extends GalleryItem>(items: T[]) {
  const [at, setAt] = useState<number | null>(null);
  const total = items.length;
  const isOpen = at !== null;
  const step = useCallback((d: number) => setAt((o) => (o === null ? o : (o + d + total) % total)), [total]);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAt(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, step]);
  return {
    open: (item: T) => setAt(items.indexOf(item)),
    lightbox: at !== null && items[at] ? <Lightbox item={items[at]} index={at} total={total} onClose={() => setAt(null)} onStep={step} /> : null,
  };
}

function Lightbox({ item, index, total, onClose, onStep }: { item: GalleryItem; index: number; total: number; onClose: () => void; onStep: (d: number) => void }) {
  const touchX = useRef<number | null>(null);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.alt}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-ink"
      onClick={onClose}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null || total < 2) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) onStep(dx < 0 ? 1 : -1);
      }}
    >
      {/* A soft, blurred copy of the picture fills the background. */}
      <Image src={cover(item)} alt="" fill sizes="10vw" quality={40} className="-z-10 scale-125 object-cover opacity-40 blur-3xl" aria-hidden="true" />

      <div className="flex items-center justify-between gap-3 p-3 text-white">
        <p className="line-clamp-1 px-2 text-sm text-white/85">
          {total > 1 && <span className="mr-2 font-bold text-white">{index + 1} / {total}</span>}
          {item.alt}
        </p>
        {item.type === "image" && item.src.startsWith("/") && (
          <a href={item.src} download onClick={(e) => e.stopPropagation()} className="ml-auto flex h-11 shrink-0 items-center rounded-full bg-white/10 px-4 text-sm font-semibold hover:bg-white/20">
            Save photo
          </a>
        )}
        <button type="button" onClick={onClose} aria-label="Close" className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center pb-2 sm:px-20 sm:pb-6">
        {item.type === "image" ? (
          // The photo fills the whole screen (keeping its shape), on phones and computers.
          <div className="absolute inset-0 sm:inset-x-20 sm:bottom-6">
            <Image key={item.src} src={item.src} alt={item.alt} fill quality={90} sizes="100vw" className="object-contain" onClick={(e) => e.stopPropagation()} />
          </div>
        ) : (
          <div onClick={(e) => e.stopPropagation()} className="flex max-h-full w-full max-w-full items-center justify-center px-2 sm:px-0">
            {item.type === "youtube" ? (
              <iframe
                key={item.youtubeId}
                src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&rel=0&playsinline=1`}
                title={item.alt}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className={`rounded-xl bg-black shadow-2xl ${item.w > item.h ? "aspect-video w-full max-w-6xl" : "aspect-[9/16] h-[min(86dvh,60rem)] max-w-full"}`}
              />
            ) : (
              <video key={item.src} src={item.src} poster={item.poster} controls autoPlay playsInline className="max-h-[86dvh] max-w-full rounded-xl bg-black shadow-2xl" />
            )}
          </div>
        )}
        {total > 1 && (
          <>
            <button type="button" onClick={(e) => (e.stopPropagation(), onStep(-1))} aria-label="Previous" className="absolute z-10 top-1/2 left-1 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 sm:left-5 sm:flex">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button type="button" onClick={(e) => (e.stopPropagation(), onStep(1))} aria-label="Next" className="absolute z-10 top-1/2 right-1 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/25 sm:right-5 sm:flex">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </>
        )}
      </div>
      {total > 1 && <p className="pb-4 text-center text-xs text-white/50 sm:hidden">Swipe to see more</p>}
    </div>
  );
}
