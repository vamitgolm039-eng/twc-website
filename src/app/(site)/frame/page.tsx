import type { Metadata } from "next";
import { FrameMaker, type FrameEdition } from "@/components/FrameMaker";
import { PageHero } from "@/components/PageHero";
import { getEditions, getNextEvent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Photo frame",
  description: "Put a Worship Convocation frame on your photo from the night and share it on your status.",
  alternates: { canonical: "/frame" },
};

export default async function FramePage() {
  const [editions, next] = await Promise.all([getEditions(), getNextEvent()]);
  const list: FrameEdition[] = [
    ...(next ? [{ label: next.title, theme: next.theme || next.title, tag: "THE WORSHIP CONVOCATION" }] : []),
    ...editions.map((e) => ({ label: `${e.theme} (TWC'${String(e.year).slice(2)})`, theme: e.theme, tag: `THE WORSHIP CONVOCATION · TWC'${String(e.year).slice(2)}` })),
  ];

  return (
    <>
      <PageHero
        eyebrow="Photo frame"
        title="I was at the altar"
        intro="Add a TWC frame to your photo from the night and share it on your WhatsApp or Instagram status."
        image="/images/gallery/journey/stage-lights-wide.jpg"
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <FrameMaker editions={list} />
        </div>
      </section>
    </>
  );
}
