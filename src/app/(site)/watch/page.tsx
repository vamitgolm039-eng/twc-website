import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { type WatchItem, WatchGrid } from "@/components/WatchGrid";
import { albums } from "@/data/albums";
import { promoClips } from "@/data/editions";
import type { GalleryItem } from "@/data/gallery";
import { getEditions, getGallery } from "@/lib/content";

export const metadata: Metadata = {
  title: "Videos",
  description: "Every Worship Convocation video in one place: full ministrations, invitations and moments from each night. Search by minister, song or year.",
  alternates: { canonical: "/watch" },
};

// Every video the site knows about: full ministrations, the albums' own clips, the editions' and the gallery's.
export default async function WatchPage() {
  const [editions, gallery] = await Promise.all([getEditions(), getGallery()]);
  const themeOf = (y: number | null) => editions.find((e) => e.year === y)?.theme;
  const seen = new Set<string>();
  const items: WatchItem[] = [];
  const add = (v: GalleryItem, part: WatchItem["part"], year: number | null) => {
    // The same clip can be on YouTube and in an album: one title in one year is shown once.
    const ids = [v.youtubeId ?? v.src, ...(year && part !== "full" ? [`${year} ${v.alt.toLowerCase()}`] : [])];
    if (ids.some((id) => seen.has(id))) return;
    ids.forEach((id) => seen.add(id));
    items.push({ ...v, part, year, theme: themeOf(year) });
  };
  const full = (id: string, title: string, year: number) =>
    add({ src: `/images/youtube/${id}.jpg`, alt: title, w: 1280, h: 720, tag: String(year), type: "youtube", youtubeId: id }, "full", year);

  for (const a of albums) {
    if (a.livestream) full(a.livestream.youtubeId, a.livestream.title, a.year);
    for (const s of a.sets ?? []) full(s.youtubeId, s.title, a.year);
  }
  for (const e of editions) for (const id of e.youtube) full(id, `${e.theme}: full ministration`, e.year);
  for (const a of albums) for (const t of a.chapters.flatMap((c) => c.tiles)) if (t.type !== "image") add(t, "night", a.year);
  for (const e of [...editions].sort((x, y) => y.year - x.year))
    for (const v of e.videos) add({ src: v.src, alt: v.title, w: 720, h: 1280, tag: String(e.year), type: "video", poster: v.poster }, "invite", e.year);
  for (const g of gallery) {
    if (g.type === "image" || (g.type === "video" && !g.poster) || (g.type === "youtube" && !g.youtubeId)) continue;
    const year = /^\d{4}$/.test(g.tag) ? Number(g.tag) : null;
    add(g, g.type === "video" || promoClips.has(g.youtubeId ?? "") ? "invite" : "night", year);
  }

  return (
    <>
      <PageHero eyebrow="TWC TV" title="Videos" intro="Full ministrations and short moments from our convocations." image="/images/gallery/2024/vivi-adjei-ministering.jpg" focus="50% 8%" />
      <section className="py-12 sm:py-16">
        <div className="container-x">
          <WatchGrid items={items} />
        </div>
      </section>
    </>
  );
}
