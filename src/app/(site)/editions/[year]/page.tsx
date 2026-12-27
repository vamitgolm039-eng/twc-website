import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlbumPreview } from "@/components/AlbumPreview";
import { GalleryGrid } from "@/components/GalleryGrid";
import { EditionMoments } from "@/components/EditionMoments";
import { MinisterCard, ministerGrid } from "@/components/MinisterCard";
import { SectionHeading } from "@/components/PageHero";
import { getAlbum } from "@/data/albums";
import { ordinal, promoClips } from "@/data/editions";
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

  // Order on the page (as the board asked): ministers, then ministration videos, then the event in photos.
  const allMinisters = [...e.ministers, ...e.alsoMinistering];
  const withPhoto = allMinisters.filter((m) => minPhotos[m]);
  const withoutPhoto = allMinisters.filter((m) => !minPhotos[m]);
  const yearItems = gallery.filter((g) => g.tag === String(e.year));
  const album = getAlbum(e.year);
  // Full recordings: the ones added in the admin first, then the album's full ministrations.
  const sets = (album?.sets ?? []).filter((x) => !e.youtube.includes(x.youtubeId));
  const full = new Set([...e.youtube, ...sets.map((x) => x.youtubeId)]);
  const posted = yearItems.filter((g) => g.type === "youtube" && !full.has(g.youtubeId ?? ""));
  const clips = posted.filter((g) => !promoClips.has(g.youtubeId ?? "")); // recorded at the convocation
  const promos = posted.filter((g) => promoClips.has(g.youtubeId ?? "")); // posted before it
  const photos = yearItems.filter((g) => g.type === "image" && !g.src.includes("/editions/"));
  const when = e.year === 2023 ? "day" : "night"; // the first convocation was held in the daytime
  const accent = album?.accent ?? "#6cc0ff"; // the colour of that year
  const hasVideos = full.size > 0 || posted.length > 0 || e.videos.length > 0;
  const jumps = [
    allMinisters.length > 0 && ["ministers", "Ministers"],
    hasVideos && ["watch", "Ministrations"],
    (album || e.highlights.length > 0) && ["highlights", "Highlights"],
    ["pictures", "Pictures"],
    ["details", "Date and venue"],
  ].filter(Boolean) as [string, string][];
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
      <div style={{ "--edition": accent } as React.CSSProperties}>
      {/* Each year has its own page: its own photo, and its own colour (--edition) in the small touches */}
      <section className="smoke relative isolate flex min-h-[88svh] items-end overflow-hidden text-white">
        {album && (
          <>
            <Image src={album.cover.src} alt={album.cover.alt} fill priority quality={85} sizes="100vw" style={{ objectPosition: album.cover.focus }} className="album-drift -z-20 object-cover" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/60 to-navy-950/10" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950/80 via-navy-950/30 to-transparent" />
          </>
        )}
        <div className="container-x pt-40 pb-12 sm:pb-16">
          <p className="text-lg font-semibold text-(--edition)">{ordinal(e.number)} convocation, {e.year}</p>
          <h1 className="mt-3 text-6xl leading-[0.9] text-white! italic sm:text-8xl lg:text-9xl">{e.theme}</h1>
          <p className="mt-6 text-lg font-semibold">
            {e.scripture}
            {e.tagline ? ` · ${e.tagline}` : ""}
          </p>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/90">{e.summary}</p>
          {album && <Link href={`/albums/${e.year}`} className="btn-primary mt-8 min-h-13 px-10 text-base">Open the album</Link>}
        </div>
      </section>

      <nav aria-label={`${e.theme}: on this page`} className="sticky top-16 z-30 border-y border-white/10 bg-navy-950/95 backdrop-blur lg:top-20">
        <ul className="container-x flex gap-1 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {jumps.map(([id, label]) => (
            <li key={id} className="shrink-0">
              <a href={`#${id}`} className="block rounded-full px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white/85 transition-colors hover:bg-(--edition) hover:text-navy-950">{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      {/* 1. MINISTERS: photo cards only; anyone without a photo yet is listed by name underneath */}
      {allMinisters.length > 0 && (
      <section id="ministers" className="scroll-mt-[7.4rem] lg:scroll-mt-[8.4rem] bg-mist py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading title="Who ministered" />
          {withPhoto.length > 0 && (
          <ul className={`mt-10 ${ministerGrid}`}>
            {withPhoto.map((m) => <MinisterCard key={m} name={m} photo={minPhotos[m]} />)}
          </ul>
          )}
          {withoutPhoto.length > 0 && (
            <p className="mt-8 text-lg text-slate-700">
              <span className="font-bold text-navy-950">{withPhoto.length > 0 ? "Also ministering: " : ""}</span>
              {withoutPhoto.join(" · ")}
            </p>
          )}
        </div>
      </section>
      )}

      {/* 2. MINISTRATIONS */}
      {hasVideos && (
        <section id="watch" className="scroll-mt-[7.4rem] lg:scroll-mt-[8.4rem] py-16 sm:py-24">
          <div className="container-x">
            <SectionHeading title="Ministrations" />
            {full.size > 0 && (
              <ul className="mt-10 grid gap-x-6 gap-y-8 md:grid-cols-2">
                {[...e.youtube.map((id) => ({ youtubeId: id, title: "", length: "" })), ...sets].map((v, i) => (
                  <li key={v.youtubeId} className={i === 0 ? "md:col-span-2" : ""}>
                    <iframe src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}`} title={v.title ? `${v.title}, full ministration` : `${e.theme}: full ministration`} loading="lazy" allowFullScreen className="aspect-video w-full rounded-2xl bg-navy-950" />
                    {v.title && <h3 className="mt-4 text-2xl">{v.title}</h3>}
                    {v.length && <p className="text-slate-600">Full ministration, {v.length}</p>}
                  </li>
                ))}
              </ul>
            )}
            {clips.length > 0 && (
              <div className="mt-10">
                <GalleryGrid items={clips} layout="strip" />
              </div>
            )}
            {(e.videos.length > 0 || promos.length > 0) && (
              <>
                <h3 className="mt-12 text-2xl">Promos &amp; invitations</h3>
                <ul className="-mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-4">
                  {e.videos.map((v) => (
                    <li key={v.src} className="w-60 shrink-0 snap-start">
                      <video src={v.src} poster={v.poster} controls preload="none" playsInline className="aspect-[9/16] w-full rounded-2xl bg-black object-cover" />
                      <p className="mt-2 text-sm font-semibold text-slate-700">{v.title}</p>
                    </li>
                  ))}
                </ul>
                {promos.length > 0 && (
                  <div className="mt-6">
                    <GalleryGrid items={promos} layout="strip" />
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {/* 3. HIGHLIGHTS: what the admin has written, then the chapters of the album */}
      {(album || e.highlights.length > 0) && (
        <section id="highlights" className="scroll-mt-[7.4rem] lg:scroll-mt-[8.4rem] bg-ink py-16 text-white sm:py-24">
          <div className="container-x">
            <h2 className="headline text-4xl text-white sm:text-5xl lg:text-6xl">
              Moment by <span className="accent text-(--edition)">moment</span>
            </h2>
            {e.highlights.length > 0 && (
              <ul className="mt-6 max-w-3xl space-y-3 text-lg text-white/90">
                {e.highlights.map((h) => (
                  <li key={h} className="flex gap-3">
                    <span className="mt-2.5 size-2 shrink-0 rounded-full bg-(--edition)" aria-hidden="true" />
                    {h}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {album && <div className="mt-10"><EditionMoments album={album} /></div>}
        </section>
      )}

      {/* 4. PHOTOS OF THE EVENT: the album when there is one, otherwise the photos added in the admin */}
      <div id="pictures" className="scroll-mt-[7.4rem] lg:scroll-mt-[8.4rem]">
        {album ? (
          <AlbumPreview album={album} theme={e.theme} title={<>The {when}, in <span className="accent text-(--edition)">pictures</span></>} />
        ) : (
          <section className="py-16 sm:py-24">
            <div className="container-x">
              <SectionHeading title={`The ${when} in pictures`} />
              {photos.length > 0 ? (
                <div className="mt-10">
                  <GalleryGrid items={photos} />
                </div>
              ) : (
                <p className="mt-6 rounded-2xl bg-mist p-6 text-slate-600">Photos from {e.theme} are coming soon.</p>
              )}
            </div>
          </section>
        )}
      </div>

      {/* 5. THE FLYER AND THE FACTS */}
      <section id="details" className="scroll-mt-[7.4rem] lg:scroll-mt-[8.4rem] py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:items-center">
          {e.flyer && <Image src={e.flyer} alt={`${e.theme} flyer`} width={1200} height={1500} quality={85} sizes="(min-width:1024px) 32vw, 100vw" className="mx-auto h-auto w-full max-w-sm rounded-2xl shadow-lg" />}
          <div>
            <SectionHeading title="Date and venue" />
            <dl className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
              {[
                ["Date", fmt(e.date)],
                ["Time", e.time],
                ["Venue", e.venue],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[5rem_1fr] gap-4 py-4 text-lg">
                  <dt className="font-semibold text-slate-500">{k}</dt>
                  <dd className="text-navy-950">{v}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/recap/${e.year}`} className="mt-8 flex items-center justify-between gap-4 rounded-2xl bg-navy-950 p-6 text-white transition hover:bg-royal-700">
              <span>
                <span className="block font-serif text-2xl font-semibold">Were you there?</span>
                <span className="text-white/80">Get your “I was there” card for your status</span>
              </span>
              <span aria-hidden="true" className="text-2xl text-(--edition)">→</span>
            </Link>
          </div>
        </div>
      </section>
      </div>

      <nav aria-label="Other editions" className="border-t border-slate-200">
        <div className="container-x flex justify-between gap-4 py-8 text-sm font-bold">
          {older ? <Link href={`/editions/${older.year}`} className="text-royal-700 hover:underline">← {older.theme} ({older.year})</Link> : <span />}
          {newer ? <Link href={`/editions/${newer.year}`} className="text-royal-700 hover:underline">{newer.theme} ({newer.year}) →</Link> : <span />}
        </div>
      </nav>
    </>
  );
}
