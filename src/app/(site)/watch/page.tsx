import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { type WatchItem, WatchGrid } from "@/components/WatchGrid";
import { getEditions, getGallery } from "@/lib/content";

export const metadata: Metadata = {
  title: "TWC TV",
  description: "Every Worship Convocation video in one place: full ministrations, invitations and moments from each night. Search by minister, song or year.",
  alternates: { canonical: "/watch" },
};

// TWC TV: every video the site knows about (edition livestreams, edition clips and the gallery's YouTube videos).
export default async function WatchPage() {
  const [editions, gallery] = await Promise.all([getEditions(), getGallery()]);
  const themeOf = (y: number | null) => editions.find((e) => e.year === y)?.theme;
  const seen = new Set<string>();
  const items: WatchItem[] = [];
  const add = (i: WatchItem) => {
    const id = i.youtubeId ?? i.src ?? i.key;
    if (seen.has(id)) return;
    seen.add(id);
    items.push(i);
  };

  for (const e of [...editions].sort((a, b) => b.year - a.year)) {
    for (const id of e.youtube)
      add({ key: `full-${id}`, kind: "youtube", youtubeId: id, poster: `/images/youtube/${id}.jpg`, title: `${e.theme}: full ministration`, year: e.year, theme: e.theme, full: true });
    for (const v of e.videos) add({ key: v.src, kind: "file", src: v.src, poster: v.poster, title: v.title, year: e.year, theme: e.theme });
  }
  for (const g of gallery) {
    const year = /^\d{4}$/.test(g.tag) ? Number(g.tag) : null;
    if (g.type === "video" && g.poster) add({ key: g.src, kind: "file", src: g.src, poster: g.poster, title: g.alt, year, theme: themeOf(year) });
    if (g.type !== "youtube" || !g.youtubeId) continue;
    add({ key: `yt-${g.youtubeId}`, kind: "youtube", youtubeId: g.youtubeId, poster: g.src, title: g.alt, year, theme: themeOf(year) });
  }

  return (
    <>
      <PageHero eyebrow="TWC TV" title="Watch" intro={`${items.length} videos from every convocation: ministrations, invitations and moments from the night.`} image="/images/gallery/2024/vivi-adjei-ministering.jpg" />
      <section className="py-12 sm:py-16">
        <div className="container-x">
          <WatchGrid items={items} />
        </div>
      </section>
    </>
  );
}
