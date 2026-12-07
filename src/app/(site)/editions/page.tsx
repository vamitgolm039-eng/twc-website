import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { ordinal } from "@/data/editions";
import { getEditions } from "@/lib/content";

export const metadata: Metadata = {
  title: "Past Editions",
  description: "Every Worship Convocation so far: More than Worship (2023), Dunamis (2024), El Bethel (2025) and The Altar (2026).",
  alternates: { canonical: "/editions" },
};

export default async function EditionsPage() {
  const editions = await getEditions();
  return (
    <>
      <PageHero eyebrow="The journey so far" title="Past editions" intro={`${editions.length} convocations since 2023, and over 2,000 worshippers gathered at the altar.`} image="/images/gallery/journey/crowd-before-the-stage.jpg" />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <ol className="grid gap-8 md:grid-cols-2">
            {editions.map((e) => (
              <li key={e.year}>
                <Link href={`/editions/${e.year}`} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 transition-shadow hover:shadow-xl">
                  <div className="relative aspect-[4/3] overflow-hidden bg-navy-950">
                    <Image src={e.flyer} alt={`${e.theme} (${e.year}) flyer`} fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-top transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute top-4 left-4 rounded-full bg-gold-500 px-3 py-1 font-display text-sm font-black text-navy-950">{e.year}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="eyebrow">{ordinal(e.number)} convocation</p>
                    <h2 className="mt-2 text-2xl font-black">{e.theme}</h2>
                    <p className="font-semibold text-sky-400">{e.scripture}</p>
                    <p className="mt-3 line-clamp-2 text-sm text-slate-600">{e.ministers.join(" · ")}</p>
                    <span className="mt-auto pt-5 text-sm font-bold text-royal-700 group-hover:underline">View edition →</span>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
