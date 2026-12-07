import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PageHero } from "@/components/PageHero";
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
    openGraph: e.flyer ? { images: [{ url: e.flyer }] } : undefined,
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

  const photos = gallery.filter(
    (g) => g.tag === String(e.year) && g.type !== "video" && !g.src.includes("/editions/") && !e.youtube.includes(g.youtubeId ?? ""),
  );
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
      <PageHero eyebrow={`${ordinal(e.number)} convocation · ${e.year}`} title={e.theme} intro={e.summary}>
        <p className="mt-4 font-display text-lg font-bold text-sky-300">
          {e.scripture}
          {e.tagline ? ` · ${e.tagline}` : ""}
        </p>
      </PageHero>

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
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

            <h2 className="mt-10 text-2xl font-extrabold">Ministers</h2>
            {e.ministers.some((m) => minPhotos[m]) && (
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {e.ministers.filter((m) => minPhotos[m]).map((m) => (
                  <li key={m} className="overflow-hidden rounded-2xl bg-mist">
                    <Image src={minPhotos[m]} alt={m} width={300} height={360} className="aspect-[5/6] w-full object-cover object-top" />
                    <p className="p-3 text-sm font-bold text-navy-950">{m}</p>
                  </li>
                ))}
              </ul>
            )}
            <ul className="mt-4 flex flex-wrap gap-2">
              {e.ministers.filter((m) => !minPhotos[m]).map((m) => (
                <li key={m} className="rounded-full bg-mist px-4 py-2 text-sm font-bold text-navy-950">{m}</li>
              ))}
            </ul>
            {e.alsoMinistering.length > 0 && (
              <p className="mt-4 text-slate-600">
                <span className="font-semibold text-navy-950">Also ministering:</span> {e.alsoMinistering.join(", ")}
              </p>
            )}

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

      {e.videos.length > 0 && (
        <section className="smoke py-16 sm:py-20">
          <div className="container-x">
            <h2 className="text-3xl font-black text-white">Videos</h2>
            <ul className="-mx-4 mt-8 flex snap-x gap-4 overflow-x-auto px-4 pb-4">
              {e.videos.map((v) => (
                <li key={v.src} className="w-60 shrink-0 snap-start">
                  <video src={v.src} poster={v.poster} controls preload="none" playsInline className="aspect-[9/16] w-full rounded-2xl bg-black object-cover" />
                  <p className="mt-2 text-sm font-semibold text-white/85">{v.title}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {e.youtube.length > 0 && (
        <section className="py-16">
          <div className="container-x">
            <h2 className="text-3xl font-black">{e.youtube.length > 1 ? "Watch" : "Full livestream"}</h2>
            <div className="mt-8 grid gap-6">
              {e.youtube.map((id) => (
                <iframe key={id} src={`https://www.youtube-nocookie.com/embed/${id}`} title={`${e.theme} message`} loading="lazy" allowFullScreen className="aspect-video w-full rounded-2xl" />
              ))}
            </div>
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section className="py-16 sm:py-20">
          <div className="container-x">
            <h2 className="text-3xl font-black">Photos &amp; clips</h2>
            <div className="mt-8">
              <GalleryGrid items={photos} />
            </div>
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
