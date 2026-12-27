import type { Metadata } from "next";
import { MinisterCard, ministerGrid } from "@/components/MinisterCard";
import { PageHero } from "@/components/PageHero";
import { getEditions } from "@/lib/content";
import { ministersFrom } from "@/lib/ministers";

export const metadata: Metadata = {
  title: "Ministers",
  description: "Every minister, choir and group that has ministered at The Worship Convocation since 2023.",
  alternates: { canonical: "/ministers" },
};

// Everyone who has ministered at TWC, from every edition. Most recent convocation first, then best-known names (see lib/ministers.ts).
export default async function MinistersPage() {
  const editions = await getEditions();
  // Only people with a photo get a card (the board asked for no empty placeholders).
  const ministers = ministersFrom(editions).filter((m) => m.photo);
  const first = Math.min(...editions.map((e) => e.year));
  return (
    <>
      <PageHero
        eyebrow="Who has ministered"
        title="Ministers"
        intro={`Ministers, choirs and groups who have led worship at The Worship Convocation since ${first}.`}
        image="/images/gallery/2024/minister-on-stage-dunamis.jpg"
        focus="50% 8%"
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <h2 className="sr-only">Everyone who has ministered</h2>
          <ul className={ministerGrid}>
            {ministers.map((m) => <MinisterCard key={m.name} name={m.name} photo={m.photo!} />)}
          </ul>
        </div>
      </section>
    </>
  );
}
