import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { Timeline } from "@/components/Timeline";
import { ordinal } from "@/data/editions";
import { getEditions } from "@/lib/content";

export const metadata: Metadata = {
  title: "Past Editions",
  description: "Every Worship Convocation so far: The Altar (2026), El Bethel (2025), Dunamis (2024) and More than Worship (2023).",
  alternates: { canonical: "/editions" },
};

// The venue's name without the address or GPS details.
const venueName = (v: string) => v.split(/[(,–]/)[0].trim();

// Every edition, newest first, on the same unfolding timeline as "Our story" (which runs oldest first).
export default async function EditionsPage() {
  const editions = [...(await getEditions())].sort((a, b) => b.year - a.year);
  return (
    <>
      <PageHero eyebrow="The journey so far" title="Past editions" intro={`${editions.length} convocations since 2023, and over 2,000 worshippers gathered in worship.`} image="/images/hero/worship-lights.jpg" />
      <section className="py-16 sm:py-24">
        <div className="container-x mx-auto max-w-5xl">
          <Timeline
            steps={editions.map((e) => ({
              key: String(e.year),
              eyebrow: `${e.year} · ${ordinal(e.number)} convocation`,
              title: e.theme,
              sub: e.scripture,
              body: e.summary,
              meta: `${venueName(e.venue)} · ${e.ministers.join(" · ")}`,
              image: e.flyer,
              alt: `${e.theme} (${e.year}) flyer`,
              href: `/editions/${e.year}`,
              linkLabel: "View edition",
            }))}
          />
        </div>
      </section>
    </>
  );
}
