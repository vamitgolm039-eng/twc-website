import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumPreview } from "@/components/AlbumPreview";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PageHero } from "@/components/PageHero";
import { getAlbum } from "@/data/albums";
import { ordinal } from "@/data/editions";
import { site } from "@/data/site";
import { getEdition, getEditions, getGallery } from "@/lib/content";

type Props = { params: Promise<{ year: string }> };

// Editions added later in the admin are rendered on first visit, then cached.
export async function generateStaticParams() {
  return (await getEditions()).map((e) => ({ year: String(e.year) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEdition(Number((await params).year));
  if (!e) return {};
  return {
    title: `${e.theme} (${e.year})`,
    description: `The ${ordinal(e.number)} Worship Convocation, "${e.theme}" (${e.scripture}), with ${e.ministers.slice(0, 4).join(", ")} and more. ${e.venue}.`,
    alternates: { canonical: `/editions/${e.year}` },
  };
}

const fmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

export default async function EditionPage({ params }: Props) {
  const { year } = await params;
  const editions = await getEditions();
  const e = editions.find((x) => x.year === Number(year));
  if (!e) notFound();
  const minPhotos = e.ministerPhotos;
  const gallery = await getGallery();

  // Order on the page (as the board asked): ministers, then ministration videos, then photos of the event.
  const allMinisters = [...e.ministers, ...e.alsoMinistering];
  const withPhoto = allMinisters.filter((m) => minPhotos[m]);
  const withoutPhoto = allMinisters.filter((m) => !minPhotos[m]);
  const yearItems = gallery.filter((g) => g.tag === String(e.year));
  const clips = yearItems.filter((g) => g.type === "youtube" && !e.youtube.includes(g.youtubeId ?? ""));
  const photos = yearItems.filter((g) => g.type === "image" && !g.src.includes("/editions/"));
  const album = getAlbum(e.year);
  const idx = editions.indexOf(e);
  const newer = editions[idx - 1];
  const older = editions[idx + 1];

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `The Worship Convocation ${e.year}: ${e.theme}`,
    description: e.summary,
    startDate: e.date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: e.venue, address: { "@type": "PostalAddress", addressLocality: "Accra", addressCountry: "GH" } },
    image: e.flyer ? [e.flyer.startsWith("http") ? e.flyer : `${site.url}${e.flyer}`] : undefined,
    organizer: { "@type": "Organization", name: site.name, url: site.url },
    performer: e.ministers.map((m) => ({ "@type": "Person", name: m })),
    isAccessibleForFree: true,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }} />
      <PageHero eyebrow={`${ordinal(e.number)} convocation · ${e.year}`} title={e.theme} intro={e.summary} image={album?.cover.src}>
        <p className="mt-4 font-display text-lg font-bold text-sky-300">
          {e.scripture}
          {e.tagline ? ` · ${e.tagline}` : ""}
        </p>
      </PageHero>

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          {e.flyer && <Image src={e.flyer} alt={`${e.theme} flyer`} width={1200} height={1500} sizes="(min-width:1024px) 35vw, 100vw" className="mx-auto h-auto w-full max-w-sm rounded-2xl shadow-lg lg:max-w-none" />}
          <div>
            <dl className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {[
                ["Date", fmt(e.date)],
                ["Time", e.time],
                ["Venue", e.venue],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 p-4">
                  <dt className="text-sm font-bold text-slate-500 uppercase">{k}</dt>
                  <dd className="text-navy-950">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/recap/${e.year}`} className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-navy-950 p-5 text-white transition hover:bg-royal-700">
              <span>
                <span className="block font-display font-bold">Were you there?</span>
                <span className="text-sm text-white/75">Get your “I was there” card for your status</span>
              </span>
              <span aria-hidden="true" className="text-2xl">→</span>
            </Link>

            {e.highlights.length > 0 && (
              <>
                <h2 className="mt-10 text-2xl font-extrabold">Highlights</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
                  {e.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 1. MINISTERS: photo cards only; anyone without a photo yet is listed by name underneath */}
      {allMinisters.length > 0 && (
      <section className="bg-mist py-16 sm:py-20">
        <div className="container-x">
          <p className="eyebrow">Who ministered</p>
          <h2 className="mt-2 text-3xl font-black">Ministers</h2>
          {withPhoto.length > 0 && (
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {withPhoto.map((m) => (
              <li key={m} className="overflow-hidden rounded-2xl bg-white shadow-sm">
                <Image src={minPhotos[m]} alt={m} width={400} height={480} sizes="(min-width:1024px) 22vw, (min-width:640px) 30vw, 45vw" className="aspect-[5/6] w-full object-cover object-top" />
                <p className="p-3 text-sm font-bold text-navy-950">{m}</p>
              </li>
            ))}
          </ul>
          )}
          {withoutPhoto.length > 0 && (
            <p className="mt-6 text-slate-700">
              <span className="font-bold text-navy-950">{withPhoto.length > 0 ? "Also ministering: " : ""}</span>
              {withoutPhoto.join(" · ")}
            </p>
          )}
        </div>
      </section>
      )}

      {/* 2. MINISTRATIONS */}
      {(e.youtube.length > 0 || clips.length > 0 || e.videos.length > 0) && (
        <section className="py-16 sm:py-20">
          <div className="container-x">
            <p className="eyebrow">Watch</p>
            <h2 className="mt-2 text-3xl font-black">Ministrations</h2>
            {e.youtube.length > 0 && (
              <div className="mt-8 grid gap-6">
                {e.youtube.map((id) => (
                  <iframe key={id} src={`https://www.youtube-nocookie.com/embed/${id}`} title={`${e.theme}: full ministration`} loading="lazy" allowFullScreen className="aspect-video w-full rounded-2xl bg-navy-950" />
                ))}
              </div>
            )}
            {clips.length > 0 && (
              <div className="mt-10">
                <GalleryGrid items={clips} layout="strip" />
              </div>
            )}
            {e.videos.length > 0 && (
              <>
                <h3 className="mt-12 text-xl font-extrabold">Promos &amp; invitations</h3>
                <ul className="-mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-4">
                  {e.videos.map((v) => (
                    <li key={v.src} className="w-60 shrink-0 snap-start">
                      <video src={v.src} poster={v.poster} controls preload="none" playsInline className="aspect-[9/16] w-full rounded-2xl bg-black object-cover" />
                      <p className="mt-2 text-sm font-semibold text-slate-700">{v.title}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      )}

      {/* 3. PHOTOS OF THE EVENT: the album when there is one, plus any photos added in the admin */}
      {album && <AlbumPreview album={album} theme={e.theme} title={<>The {e.year === 2023 ? "day" : "night"}, in <span className="accent text-sky-300">pictures</span></>} />}
      {(!album || photos.length > 0) && (
      <section className="border-t border-slate-100 py-16 sm:py-20">
        <div className="container-x">
          <p className="eyebrow">On the night</p>
          <h2 className="mt-2 text-3xl font-black">Photos</h2>
          {photos.length > 0 ? (
            <div className="mt-8">
              <GalleryGrid items={photos} />
            </div>
          ) : (
            <p className="mt-6 rounded-2xl bg-mist p-6 text-slate-600">Photos from {e.theme} are coming soon.</p>
          )}
        </div>
      </section>
      )}

      <nav aria-label="Other editions" className="border-t border-slate-200">
        <div className="container-x flex justify-between gap-4 py-8 text-sm font-bold">
          {older ? <Link href={`/editions/${older.year}`} className="text-royal-700 hover:underline">← {older.theme} ({older.year})</Link> : <span />}
          {newer ? <Link href={`/editions/${newer.year}`} className="text-royal-700 hover:underline">{newer.theme} ({newer.year}) →</Link> : <span />}
        </div>
      </nav>
    </>
  );
}
