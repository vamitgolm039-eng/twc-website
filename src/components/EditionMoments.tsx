import Image from "next/image";
import Link from "next/link";
import type { Album } from "@/data/albums";
import type { LineupEntry } from "@/lib/lineup";

type Card = { id: string; name: string; src: string; focus?: string; landscape: boolean; href?: string };

/** A row of upright cards that slides sideways. A card opens the album at that chapter; without a chapter it is just the picture and the name. */
function CardRow({ cards, label }: { cards: Card[]; label: string }) {
  const frame = "group relative isolate flex aspect-[3/4] items-end overflow-hidden rounded-2xl bg-white/5";
  return (
    <ul aria-label={label} className="flex snap-x scroll-px-(--edge) [scrollbar-color:#ffffff40_transparent] [scrollbar-width:thin] gap-2 overflow-x-auto px-(--edge) pb-4 [--edge:1rem] sm:[--edge:1.5rem] lg:gap-3 lg:[--edge:max(2rem,calc((100vw-72rem)/2+2rem))]">
      {cards.map((c) => {
        const inside = (
          <>
            {/* landscape photos are cut to an upright card, so a file twice as wide is fetched to stay sharp */}
            <Image src={c.src} alt="" fill quality={85} sizes={c.landscape ? "600px" : "300px"} style={{ objectPosition: c.focus ?? "50% 25%" }} className="-z-20 object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/10 to-transparent" />
            <span className="block p-5">
              <span className="block h-0.5 w-8 bg-(--edition) transition-[width] duration-500 group-hover:w-16" />
              <span className="mt-3 block font-serif text-2xl leading-tight font-semibold text-white italic">{c.name}</span>
            </span>
          </>
        );
        return (
          <li key={c.id} className="w-60 shrink-0 snap-start sm:w-72">
            {c.href ? <Link href={c.href} className={frame}>{inside}</Link> : <div className={frame}>{inside}</div>}
          </li>
        );
      })}
    </ul>
  );
}

/** Every minister of a convocation, all with the same card. */
export function LineupRow({ lineup, year }: { lineup: LineupEntry[]; year: number }) {
  return (
    <CardRow
      label="Ministers"
      cards={lineup.map((m) => ({ id: m.name, name: m.name, src: m.src, focus: m.focus, landscape: m.landscape, href: m.chapter && `/albums/${year}#${m.chapter}` }))}
    />
  );
}

/** The other chapters of the album: the band, the people and so on. */
export function EditionMoments({ album, lineup }: { album: Album; lineup: LineupEntry[] }) {
  const ministers = new Set(lineup.map((m) => m.chapter));
  const cards = album.chapters
    .filter((c) => !ministers.has(c.id))
    .flatMap((c) => {
      const t = c.tiles.find((x) => x.type === "image") ?? c.tiles[0];
      return t ? [{ id: c.id, name: c.name, src: t.type === "video" ? t.poster! : t.src, focus: t.focus, landscape: t.w > t.h, href: `/albums/${album.year}#${c.id}` }] : [];
    });
  return cards.length > 0 ? <CardRow label="Moments" cards={cards} /> : null;
}
