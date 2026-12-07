"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { GalleryItem } from "@/data/gallery";

type Tag = { id: GalleryItem["tag"] | "all"; label: string };

export function GalleryGrid({ items, tags, initialTag = "all" }: { items: GalleryItem[]; tags?: Tag[]; initialTag?: Tag["id"] }) {
  const [tag, setTag] = useState<Tag["id"]>(initialTag);
  const [open, setOpen] = useState<number | null>(null);
  const shown = useMemo(() => (tag === "all" ? items : items.filter((i) => i.tag === tag)), [items, tag]);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + shown.length) % shown.length)), [shown.length]);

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

  const current = open === null ? null : shown[open];

  return (
    <div>
      {tags && (
        <div role="group" aria-label="Filter by edition" className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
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

      <ul className="columns-2 gap-3 sm:columns-3 lg:columns-4 [&>li]:mb-3">
        {shown.map((item, i) => (
          <li key={item.src} className="break-inside-avoid">
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block w-full overflow-hidden rounded-xl bg-navy-950"
              aria-label={`Open ${item.type === "video" ? "video" : "photo"}: ${item.alt}`}
            >
              <Image
                src={item.type === "video" ? item.poster! : item.src}
                alt={item.alt}
                width={item.w}
                height={item.h}
                sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
                className="h-auto w-full transition-transform duration-500 group-hover:scale-105"
              />
              {item.type === "video" && (
                <span className="absolute inset-0 flex items-center justify-center bg-navy-950/25">
                  <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-navy-950 shadow-lg">
                    <svg viewBox="0 0 24 24" className="ml-1 size-6 fill-current" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
                  </span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {current && (
        <div role="dialog" aria-modal="true" aria-label={current.alt} className="fixed inset-0 z-50 flex flex-col bg-ink/95" onClick={close}>
          <div className="flex items-center justify-between p-3 text-white">
            <p className="line-clamp-1 px-2 text-sm text-white/80">{current.alt}</p>
            <button type="button" onClick={close} aria-label="Close" className="flex size-11 items-center justify-center rounded-full hover:bg-white/10">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-6 sm:px-16" onClick={(e) => e.stopPropagation()}>
            {current.type === "video" ? (
              <video key={current.src} src={current.src} poster={current.poster} controls autoPlay playsInline className="max-h-full max-w-full rounded-lg" />
            ) : (
              <Image key={current.src} src={current.src} alt={current.alt} width={current.w} height={current.h} sizes="100vw" className="max-h-full w-auto max-w-full rounded-lg object-contain" />
            )}
            {shown.length > 1 && (
              <>
                <button type="button" onClick={() => step(-1)} aria-label="Previous" className="absolute top-1/2 left-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-4">
                  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next" className="absolute top-1/2 right-1 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-4">
                  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
