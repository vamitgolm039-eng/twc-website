import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PrintButton } from "@/components/PrintButton";
import { partners, site } from "@/data/site";
import { getEditions, getImpact, getOutreach } from "@/lib/content";

export const metadata: Metadata = {
  title: "Partnership pack",
  description: "The Worship Convocation at a glance for partners and sponsors: who we are, what we've done, and how to partner in cash or in kind.",
  alternates: { canonical: "/partner-pack" },
};

const fmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Africa/Accra" }).format(new Date(iso));

// One page to send to companies and churches. Every number comes from the admin (Editions, Outreach, Site content).
export default async function PartnerPackPage() {
  const [editions, impact, outreach] = await Promise.all([getEditions(), getImpact(), getOutreach()]);
  const stats = [
    [String(editions.length), "convocations since " + site.founded],
    [impact.worshippers, "worshippers"],
    [outreach.length ? String(outreach.length) : "", outreach.length === 1 ? "community outreach" : "community outreaches"],
    [impact.volunteers, "volunteers"],
    [impact.given, "given to those in need"],
  ].filter(([n]) => n);

  return (
    <article className="bg-white print:text-black">
      <header className="smoke relative isolate overflow-hidden text-white print:bg-navy-950">
        <Image src="/images/hero/worship-lights.jpg" alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-30" />
        <div className="container-x py-16 sm:py-20">
          <Image src="/images/brand/logo.png" alt={site.name} width={696} height={461} className="w-40" />
          <p className="eyebrow mt-8">Partnership pack</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-black text-white sm:text-5xl">Partner with The Worship Convocation</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/80">
            An interdenominational all-night gathering of worship and prayer in Accra, Ghana, free for everyone and run by young volunteers. Beyond the convocations, we serve orphans, widows, the aged and young people in need.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 print:hidden">
            <Link href="/partners#enquire" className="btn-gold">Become a partner</Link>
            <PrintButton className="btn-outline" />
          </div>
        </div>
      </header>

      <section className="border-b border-slate-100 py-12">
        <dl className="container-x flex flex-wrap justify-center gap-x-16 gap-y-6 text-center">
          {stats.map(([n, l]) => (
            <div key={l}>
              <dd className="font-serif text-4xl font-semibold text-royal-700">{n}</dd>
              <dt className="mt-1 text-sm font-semibold text-slate-600">{l}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="py-14 break-inside-avoid">
        <div className="container-x">
          <p className="eyebrow">The journey so far</p>
          <h2 className="mt-2 text-3xl font-extrabold">Every convocation</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {editions.map((e) => (
              <li key={e.year} className="overflow-hidden rounded-2xl border border-slate-200 break-inside-avoid">
                <div className="relative aspect-[4/5] bg-mist">
                  <Image src={e.flyer} alt={`${e.theme} flyer`} fill sizes="(min-width:1024px) 22vw, 45vw" className="object-contain" />
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold text-sky-400">{fmt(e.date)}</p>
                  <p className="font-serif text-xl font-semibold text-navy-950">{e.theme}</p>
                  <p className="text-sm text-slate-500">{e.venue.split(",")[0]}</p>
                  <p className="mt-1 text-sm text-slate-600">{e.ministers.length + e.alsoMinistering.length} ministers</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {outreach.length > 0 && (
        <section className="bg-mist py-14 break-inside-avoid">
          <div className="container-x">
            <p className="eyebrow">Beyond the convocations</p>
            <h2 className="mt-2 text-3xl font-extrabold">Outreach &amp; donations</h2>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {outreach.map((a) => (
                <li key={a.title + a.date} className="flex gap-4 rounded-2xl bg-white p-4 break-inside-avoid">
                  <div className="relative size-28 shrink-0 overflow-hidden rounded-xl">
                    <Image src={a.image} alt="" fill sizes="112px" className="object-cover" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-sky-400">{fmt(a.date)}</p>
                    <p className="font-bold text-navy-950">{a.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{a.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="py-14 break-inside-avoid">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">How to partner</p>
            <h2 className="mt-2 text-3xl font-extrabold">In cash or in kind</h2>
            <div className="mt-6 grid gap-4">
              <div className="rounded-2xl border border-slate-200 p-5">
                <h3 className="text-lg font-extrabold">Partner in cash</h3>
                <p className="mt-1 text-slate-600">Sponsor a convocation or an outreach: venue, sound, lights, stage, livestream and gifts for those in need. One-off or monthly, by bank transfer or Mobile Money.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-5">
                <h3 className="text-lg font-extrabold">Partner in kind</h3>
                <p className="mt-1 text-slate-600">Equipment, printing and branding, refreshments and transport, or food, clothing and medical supplies for our outreaches.</p>
              </div>
            </div>
          </div>
          <div>
            {partners.media.length > 0 && (
              <>
                <p className="eyebrow">Partners who have stood with us</p>
                <ul className="mt-4 flex flex-wrap items-center gap-6">
                  {partners.media.map((p) => (
                    <li key={p.name}>
                      <Image src={p.logo} alt={p.name} width={480} height={300} className="h-10 w-auto object-contain" />
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="smoke py-14 text-white break-inside-avoid print:bg-navy-950">
        <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-black text-white">Let&apos;s talk</h2>
            <p className="mt-2 text-white/80">
              {site.phoneDisplay} (call or WhatsApp) · {site.email} · {site.url.replace(/^https?:\/\//, "")}
            </p>
          </div>
          <Link href="/partners#enquire" className="btn-gold print:hidden">Become a partner</Link>
        </div>
      </section>
    </article>
  );
}
