import type { Metadata } from "next";
import { AlbumPreview } from "@/components/AlbumPreview";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { albums } from "@/data/albums";
import { altarLivestream, galleryTagsFor } from "@/data/gallery";
import { site } from "@/data/site";
import { getEditions, getGallery, getWatch } from "@/lib/content";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos, videos and full livestreams from every Worship Convocation since 2023, and from our outreach.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const [gallery, editions, watch] = await Promise.all([getGallery(), getEditions(), getWatch()]);
  return (
    <>
      <PageHero eyebrow="Gallery" title="Moments from TWC" intro="Photos and videos from our convocations and outreach. Tap any picture to view it full screen." image="/images/gallery/journey/hand-raised-in-worship.jpg">
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#watch" className="btn-primary">Watch a livestream</a>
          <a href="/invite#frame" className="btn-outline">Were you there? Frame your photo</a>
        </div>
      </PageHero>
      {albums.map((a) => {
        const theme = editions.find((e) => e.year === a.year)?.theme ?? "The Worship Convocation";
        return <AlbumPreview key={a.year} album={a} theme={theme} title={<>The {a.year} <span className="accent text-sky-300">album</span></>} />;
      })}
      <section id="watch" className="scroll-mt-20 bg-mist py-16 sm:py-20">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Watch"
              title={watch.youtubeId ? watch.title || "Watch now" : "Watch TWC"}
              intro={watch.youtubeId ? "More ministrations from every convocation below." : "Our latest full livestream. Ministrations from every convocation are below."}
            />
            <a href={site.socials.youtube} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              Subscribe on YouTube
            </a>
          </div>
          <div className="mt-10 aspect-video overflow-hidden rounded-2xl bg-navy-950 shadow-xl">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${watch.youtubeId || altarLivestream.youtubeId}`}
              title={watch.youtubeId ? watch.title || "The Worship Convocation on YouTube" : altarLivestream.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="size-full"
            />
          </div>
        </div>
      </section>
      <section className="py-12 sm:py-16">
        <div className="container-x">
          <GalleryGrid items={gallery} tags={galleryTagsFor(gallery, editions)} />
        </div>
      </section>
    </>
  );
}
