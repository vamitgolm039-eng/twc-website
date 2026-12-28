import type { Album } from "@/data/albums";
import type { Edition } from "@/data/editions";
import { ministersFrom } from "@/lib/ministers";

/** Shown behind the name of anyone TWC has no sharp photo of yet: the TWC emblem on the stage, with nobody in it. */
export const STAGE = "/images/ministers/twc-stage.jpg";

/** One minister of a convocation. chapter: their part of that year's album, when they have one. */
export type LineupEntry = { name: string; photo?: string; src: string; focus?: string; landscape: boolean; chapter?: string };

const key = (name: string) => name.replace(/\s*\(.*\)/, "").trim().toLowerCase(); // "The Lifted Music (TLM)" is "The Lifted Music"

/**
 * Everyone who ministered at a convocation, each shown the same way (the board's rule: highlight all of them or none).
 * The picture is one from that night, or their portrait, or the stage.
 */
export function lineupOf(e: Edition, editions: Edition[], album?: Album): LineupEntry[] {
  const known = new Map(ministersFrom(editions).map((m) => [key(m.name), m]));
  const chapters = new Map((album?.chapters ?? []).map((c) => [key(c.name), c]));
  // The names on the flyer, then anyone else who has a chapter in the album (AJ Arjarquah in 2025).
  const names = [...e.ministers, ...e.alsoMinistering];
  const listed = new Set(names.map(key));
  for (const k of chapters.keys()) if (known.has(k) && !listed.has(k)) names.push(known.get(k)!.name);

  return names.map((name) => {
    const chapter = chapters.get(key(name));
    const tile = chapter?.tiles.find((t) => t.type === "image") ?? chapter?.tiles[0];
    const photo = e.ministerPhotos[name] ?? known.get(key(name))?.photo;
    return {
      name,
      photo,
      src: tile ? (tile.type === "video" ? tile.poster! : tile.src) : (photo ?? STAGE),
      focus: tile ? tile.focus : photo ? "50% 0%" : "50% 50%",
      landscape: tile ? tile.w > tile.h : false,
      chapter: chapter?.id,
    };
  });
}
