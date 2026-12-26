import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { getEditions } from "@/lib/content";
import { initials, ministersFrom } from "@/lib/ministers";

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
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {ministers.map((m) => (
              <li key={m.name} className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                {m.photo ? (
                  <Image
                    src={m.photo}
                    alt={m.name}
                    width={400}
                    height={480}
                    sizes="(min-width:1024px) 18vw, (min-width:640px) 30vw, 45vw"
                    className="aspect-[5/6] w-full object-cover object-top"
                  />
                ) : (
                  <div aria-hidden="true" className="flex aspect-[5/6] w-full items-center justify-center bg-navy-950 font-display text-5xl font-black text-sky-300">
                    {initials(m.name)}
                  </div>
                )}
                <h2 className="p-4 text-base leading-tight font-extrabold text-navy-950">{m.name}</h2>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
