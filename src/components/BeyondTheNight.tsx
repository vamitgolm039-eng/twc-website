import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/PageHero";
import { partners } from "@/data/site";
import type { Testimony } from "@/lib/content";

/**
 * Home: what the worship leads to. The latest outreach, the partners who stand with TWC, and people's own words.
 * Testimonies come only from the ones approved in the admin; with none yet, that part is simply not there.
 */
export function BeyondTheNight({ outreach, testimonies }: { outreach?: { title: string; date: string; summary: string }; testimonies: Testimony[] }) {
  const words = [...testimonies].filter((t) => t.body).sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 3);
  return (
    <section className="bg-mist py-16 sm:py-24">
      <div className="container-x">
        <SectionHeading eyebrow="Beyond the night" title="Worship that reaches the community" />
        <div className="mt-10 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <Link href="/outreach" className="group relative isolate flex min-h-[26rem] items-end overflow-hidden rounded-2xl bg-navy-950 sm:min-h-[32rem]">
            <Image src="/images/gallery/outreach/potters-village-30.jpg" alt="A TWC volunteer sharing drinks with the children at The Potter's Village" fill quality={85} sizes="(min-width:1024px) 62vw, 160vw" className="-z-20 object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/75 via-45% to-transparent" />
            <span className="block p-6 text-white sm:p-8">
              {outreach && (
                <>
                  <span className="block font-semibold text-white">{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(outreach.date))}</span>
                  <span className="mt-1 block font-serif text-3xl leading-tight font-semibold sm:text-4xl">{outreach.title}</span>
                  <span className="mt-3 block max-w-xl text-white/85">{outreach.summary}</span>
                </>
              )}
              <span className="mt-4 inline-block font-bold underline underline-offset-4">See our outreach</span>
            </span>
          </Link>
          <div className="flex flex-col justify-between gap-8 rounded-2xl bg-white p-6 ring-1 ring-slate-200 sm:p-8">
            <div>
              <h3 className="text-2xl sm:text-3xl">On record</h3>
              <p className="mt-2 text-slate-600">The Potter&apos;s Village (Home) – Ghana honoured TWC with this certificate.</p>
              <Image src="/images/gallery/outreach/potters-village-certificate.jpg" alt="Certificate of honour from The Potter's Village (Home) – Ghana, 26 December 2025" width={1154} height={836} quality={85} sizes="(min-width:1024px) 32vw, 90vw" className="mt-5 w-full rounded-xl border border-slate-200" />
            </div>
            <Link href="/partners" className="btn-primary self-start">Partner with us</Link>
          </div>
        </div>

        {words.length > 0 && (
          <div className="mt-14">
            <h3 className="text-2xl sm:text-3xl">In their own words</h3>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {words.map((t) => (
                <li key={t.id} className="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                  <p className="line-clamp-6 flex-1 text-slate-700">“{t.body}”</p>
                  <p className="mt-5 font-bold text-navy-950">{t.name}</p>
                  {t.edition_year && <p className="text-sm text-slate-500">TWC {t.edition_year}</p>}
                </li>
              ))}
            </ul>
            <Link href="/testimonies" className="btn-ghost mt-6">More testimonies</Link>
          </div>
        )}

        <div className="mt-14 border-t border-slate-200 pt-10">
          <h3 className="text-center text-xl">Our partners</h3>
          <ul className="mt-6 flex flex-wrap items-center justify-center gap-4">
            {[...partners.ministry, ...partners.media].map((p) => (
              <li key={p.name} className="flex h-24 w-36 items-center justify-center rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:w-44">
                <Image src={p.logo} alt={p.name} width={480} height={300} className="max-h-full w-auto object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
