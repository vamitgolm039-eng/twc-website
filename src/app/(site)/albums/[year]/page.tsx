import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumView } from "@/components/AlbumView";
import { AlbumYears } from "@/components/AlbumYears";
import { LineupRow } from "@/components/EditionMoments";
import { GalleryGrid } from "@/components/GalleryGrid";
import { albums, getAlbum } from "@/data/albums";
import { promoClips } from "@/data/editions";
import { getEdition, getEditions, getGallery } from "@/lib/content";
import { lineupOf } from "@/lib/lineup";

type Props = { params: Promise<{ year: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => albums.map((a) => ({ year: String(a.year) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const album = getAlbum(Number((await params).year));
  if (!album) return {};
  const theme = (await getEdition(album.year))?.theme ?? "The Worship Convocation";
  return {
    title: `${theme} ${album.year}: the album`,
    description: `Photos and videos from ${theme}, The Worship Convocation ${album.year}.`,
    alternates: { canonical: `/albums/${album.year}` },
    openGraph: { images: [album.cover.src] },
  };
}

export default async function AlbumPage({ params }: Props) {
  const album = getAlbum(Number((await params).year));
  if (!album) notFound();
  const [edition, editions, gallery] = await Promise.all([getEdition(album.year), getEditions(), getGallery()]);
  const theme = edition?.theme ?? "The Worship Convocation";
  // The album to open after this one: the year before, and from the first year back to the newest.
  const next = albums[(albums.indexOf(album) + 1) % albums.length];
  const nextTheme = editions.find((e) => e.year === next.year)?.theme ?? String(next.year);
  const when = album.year === 2023 ? "day" : "night"; // the first convocation was held in the daytime
  // Videos added in Admin > Gallery that are not in the album already. For the newest year they are the invitations
  // and previews posted before the night; for earlier years they are more clips from the night itself.
  const inAlbum = new Set([album.livestream?.youtubeId, ...(album.sets ?? []).map((s) => s.youtubeId), ...album.chapters.flatMap((c) => c.tiles.map((t) => t.youtubeId))].filter(Boolean));
  const invitations = album === albums[0];
  const before = (g: (typeof gallery)[number]) => g.type === "video" || promoClips.has(g.youtubeId ?? ""); // posted before the night, not filmed at it
  const extra = gallery.filter((g) => g.tag === String(album.year) && g.type !== "image" && !inAlbum.has(g.youtubeId) && (!invitations || before(g)));
  const lineup = edition ? lineupOf(edition, editions, album) : [];

  return (
    <>
      <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-navy-950">
        <Image src={album.cover.src} alt={album.cover.alt} fill priority quality={85} sizes="100vw" style={{ objectPosition: album.cover.focus }} className="album-drift -z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/55 to-navy-950/10" />
        <div className="container-x pt-40 pb-12 sm:pb-16">
          <AlbumYears current={album.year} />
          <h1 className="mt-8 text-7xl leading-[0.9] text-white! italic sm:text-9xl">{theme}</h1>
          <p className="mt-6 max-w-xl text-lg text-white/90">
            The {album.year} album: one {when} of worship{edition ? ` at ${edition.venue.replace(/\s*\(GPS[^)]*\)/, "")}` : ""}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {album.sets && <a href="#full-sets" className="btn-primary">Watch full ministrations</a>}
            {album.livestream && <a href="#full-night" className="btn-primary">Watch the full night</a>}
            <Link href="/moments" className="btn-outline">Find yourself</Link>
          </div>
        </div>
      </section>

      {/* Every minister of that year, all shown the same way */}
      {lineup.length > 0 && (
        <section className="bg-navy-950 pt-16 pb-12 text-white sm:pt-24" style={{ "--edition": album.accent } as React.CSSProperties}>
          <div className="container-x">
            <h2 className="headline text-4xl text-white! sm:text-6xl">Everyone who <span className="accent text-(--edition)">ministered</span></h2>
          </div>
          <div className="mt-8 sm:mt-10"><LineupRow lineup={lineup} year={album.year} /></div>
        </section>
      )}

      <AlbumView key={album.year} chapters={album.chapters} accent={album.accent} />

      {album.sets && (
        <section id="full-sets" className="scroll-mt-20 bg-ink py-16 text-white sm:py-24">
          <div className="container-x">
            <h2 className="text-3xl text-white! sm:text-5xl">Stay for the whole ministration</h2>
            <ul className={`mt-8 grid gap-x-6 gap-y-10 ${album.sets.length % 3 === 0 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
              {album.sets.map((s) => (
                <li key={s.youtubeId}>
                  <div className="aspect-video overflow-hidden rounded-2xl bg-black">
                    <iframe src={`https://www.youtube-nocookie.com/embed/${s.youtubeId}`} title={`${s.title}, full ministration`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="size-full" />
                  </div>
                  <h3 className="mt-4 text-2xl text-white!">{s.title}</h3>
                  <p className="text-white/70">{s.length}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {album.livestream && (
        <section id="full-night" className="scroll-mt-20 bg-ink py-16 text-white sm:py-24">
          <div className="container-x">
            <h2 className="text-3xl text-white! sm:text-5xl">Watch the full night</h2>
            <div className="mt-8 aspect-video overflow-hidden rounded-2xl bg-black">
              <iframe src={`https://www.youtube-nocookie.com/embed/${album.livestream.youtubeId}`} title={album.livestream.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="size-full" />
            </div>
          </div>
        </section>
      )}

      {extra.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <h2 className="text-3xl sm:text-4xl">{invitations ? "Before the night" : "More clips"}</h2>
            <p className="mt-3 text-lg text-slate-600">{invitations ? `The invitations and previews that called everyone to ${theme}.` : `More short videos from ${theme}.`}</p>
            <div className="mt-8">
              <GalleryGrid items={extra} layout="strip" />
            </div>
          </div>
        </section>
      )}

      <section className="bg-mist py-14">
        <div className="container-x flex flex-wrap items-center justify-between gap-6">
          <h2 className="text-2xl sm:text-3xl">Share the {when} with someone who missed it.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href={`/recap/${album.year}`} className="btn-primary">Get your “I was there” card</Link>
            <Link href={`/editions/${album.year}`} className="btn-ghost">About {theme}</Link>
          </div>
        </div>
      </section>

      <Link href={`/albums/${next.year}`} className="group relative isolate flex min-h-[70svh] items-end overflow-hidden bg-navy-950">
        <Image src={next.cover.src} alt="" fill quality={85} sizes="100vw" style={{ objectPosition: next.cover.focus }} className="-z-20 object-cover transition duration-1000 group-hover:scale-[1.03]" />
        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/40 to-navy-950/20" />
        <span className="container-x block py-12 text-white sm:py-16">
          <span className="block text-lg font-semibold" style={{ color: next.accent }}>Next album, {next.year}</span>
          <span className="mt-2 block font-serif text-5xl leading-none font-semibold italic sm:text-8xl">{nextTheme}</span>
        </span>
      </Link>
    </>
  );
}
