import Image from "next/image";
import Link from "next/link";
import type { Album } from "@/data/albums";

/** The night, moment by moment: one picture per chapter of the album, each opening the album at that chapter. */
export function EditionMoments({ album }: { album: Album }) {
  const cards = album.chapters.flatMap((c) => {
    const t = c.tiles.find((x) => x.type === "image") ?? c.tiles[0];
    return t ? [{ id: c.id, name: c.name, tile: t, src: t.type === "video" ? t.poster! : t.src }] : [];
  });
  return (
    <ul className="flex snap-x scroll-px-(--edge) [scrollbar-color:#ffffff40_transparent] [scrollbar-width:thin] gap-2 overflow-x-auto px-(--edge) pb-4 [--edge:1rem] sm:[--edge:1.5rem] lg:gap-3 lg:[--edge:max(2rem,calc((100vw-72rem)/2+2rem))]">
      {cards.map((c) => (
        <li key={c.id} className="w-60 shrink-0 snap-start sm:w-72">
          <Link href={`/albums/${album.year}#${c.id}`} className="group relative isolate flex aspect-[3/4] items-end overflow-hidden rounded-2xl bg-white/5">
            {/* landscape photos are cut to an upright card, so a file twice as wide is fetched to stay sharp */}
            <Image src={c.src} alt="" fill quality={85} sizes={c.tile.w > c.tile.h ? "600px" : "300px"} style={{ objectPosition: c.tile.focus ?? "50% 25%" }} className="-z-20 object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/10 to-transparent" />
            <span className="block p-5">
              <span className="block h-0.5 w-8 bg-(--edition) transition-[width] duration-500 group-hover:w-16" />
              <span className="mt-3 block font-serif text-2xl leading-tight font-semibold text-white italic">{c.name}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
