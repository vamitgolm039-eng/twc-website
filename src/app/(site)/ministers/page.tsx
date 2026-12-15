import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { getEditions } from "@/lib/content";
import { initials, ministersFrom, photoPosition } from "@/lib/ministers";

export const metadata: Metadata = {
  title: "Ministers",
  description: "Every minister, choir and group that has ministered at The Worship Convocation since 2023, and the years they led us in worship.",
  alternates: { canonical: "/ministers" },
};

// Everyone who has ministered at TWC, from every edition. Most appearances first.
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
                    className={`aspect-[5/6] w-full object-cover ${photoPosition(m.photo)}`}
                  />
                ) : (
                  <div aria-hidden="true" className="flex aspect-[5/6] w-full items-center justify-center bg-navy-950 font-display text-5xl font-black text-sky-300">
                    {initials(m.name)}
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <h2 className="text-base leading-tight font-extrabold text-navy-950">{m.name}</h2>
                  <p className="mt-1 text-xs font-semibold text-slate-500">
                    {m.years.length > 1 ? `Ministered ${m.years.length} times` : "Ministered once"}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                    {m.years.map((y) => (
                      <Link
                        key={y.year}
                        href={`/editions/${y.year}`}
                        title={y.theme}
                        className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-bold text-royal-700 hover:bg-royal-700 hover:text-white"
                      >
                        {y.year}
                      </Link>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
