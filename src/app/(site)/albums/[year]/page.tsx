import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumView } from "@/components/AlbumView";
import { GalleryGrid } from "@/components/GalleryGrid";
import { albumCount, albums, getAlbum } from "@/data/albums";
import { getEdition, getGallery } from "@/lib/content";

type Props = { params: Promise<{ year: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => albums.map((a) => ({ year: String(a.year) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const album = getAlbum(Number((await params).year));
  if (!album) return {};
  const theme = (await getEdition(album.year))?.theme ?? "The Worship Convocation";
  const { photos, videos } = albumCount(album);
  return {
    title: `${theme} ${album.year}: the album`,
    description: `${photos} photos and ${videos} videos from ${theme}, The Worship Convocation ${album.year}.`,
    alternates: { canonical: `/albums/${album.year}` },
    openGraph: { images: [album.cover.src] },
  };
}

export default async function AlbumPage({ params }: Props) {
  const album = getAlbum(Number((await params).year));
  if (!album) notFound();
  const [edition, gallery] = await Promise.all([getEdition(album.year), getGallery()]);
  const theme = edition?.theme ?? "The Worship Convocation";
  const { photos, videos } = albumCount(album);
  // Invitations and previews posted before the night (managed in Admin > Gallery).
  const before = gallery.filter((g) => g.tag === String(album.year) && g.type !== "image" && g.youtubeId !== album.livestream?.youtubeId);

  return (
    <>
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-navy-950">
        <Image src={album.cover.src} alt={album.cover.alt} fill priority quality={85} sizes="100vw" className="-z-20 object-cover object-[45%_30%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/55 to-navy-950/10" />
        <div className="container-x pt-40 pb-12 sm:pb-16">
          <h1 className="text-7xl leading-[0.9] text-white! italic sm:text-9xl">{theme}</h1>
          <p className="mt-6 max-w-xl text-lg text-white/90">
            The {album.year} album: {photos} photos and {videos} videos from one night of worship{edition ? ` at ${edition.venue}` : ""}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {album.livestream && <a href="#full-night" className="btn-primary">Watch the full night</a>}
            <Link href="/moments" className="btn-outline">Find yourself</Link>
          </div>
        </div>
      </section>

      <AlbumView chapters={album.chapters} />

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

      {before.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <h2 className="text-3xl sm:text-4xl">Before the night</h2>
            <p className="mt-3 text-lg text-slate-600">The invitations and previews that called everyone to {theme}.</p>
            <div className="mt-8">
              <GalleryGrid items={before} layout="strip" />
            </div>
          </div>
        </section>
      )}

      <section className="bg-mist py-14">
        <div className="container-x flex flex-wrap items-center justify-between gap-6">
          <h2 className="text-2xl sm:text-3xl">Share the night with someone who missed it.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href={`/recap/${album.year}`} className="btn-primary">Get your “I was there” card</Link>
            <Link href={`/editions/${album.year}`} className="btn-ghost">About {theme}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
