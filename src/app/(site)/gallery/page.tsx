import type { Metadata } from "next";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PageHero } from "@/components/PageHero";
import { galleryTagsFor } from "@/data/gallery";
import { getEditions, getGallery } from "@/lib/content";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos and videos from The Worship Convocation: The Altar (2026), El Bethel (2025), earlier editions and our outreach.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const [gallery, editions] = await Promise.all([getGallery(), getEditions()]);
  return (
    <>
      <PageHero eyebrow="Gallery" title="Moments of worship & surrender" intro="Photos and videos from our convocations and outreach. Tap any picture to view it full screen." image="/images/gallery/journey/hand-raised-in-worship.jpg">
        <a href="/invite#frame" className="btn-outline mt-8">Were you there? Frame your photo</a>
      </PageHero>
      <section className="py-12 sm:py-16">
        <div className="container-x">
          <GalleryGrid items={gallery} tags={galleryTagsFor(gallery, editions)} />
        </div>
      </section>
    </>
  );
}
