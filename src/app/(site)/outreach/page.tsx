import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GalleryGrid } from "@/components/GalleryGrid";
import { GoalTracker } from "@/components/GoalTracker";
import { ImpactBand } from "@/components/ImpactBand";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { initiatives } from "@/data/site";
import { getEditions, getGallery, getImpact, getOutreach, getOutreachGoal, getPrayers } from "@/lib/content";

export const metadata: Metadata = {
  title: "Outreach",
  description:
    "Worship that reaches the community: The Worship Convocation supports orphans, widows, the aged, children with disabilities and young people in need across Accra (James 1:27).",
  alternates: { canonical: "/outreach" },
};

const ways = [
  { title: "Give", text: "Fund donations, school fees and medical outreaches by bank transfer or mobile money.", href: "/give", cta: "Give now" },
  { title: "Donate items", text: "Food, clothing, toiletries, school supplies or medical supplies for the next outreach.", href: "/partners#enquire", cta: "Partner in kind" },
  { title: "Serve with us", text: "Join the team on outreach days: visiting homes, sharing gifts, screening and caring.", href: "/volunteer#join", cta: "Volunteer" },
];

export default async function OutreachPage() {
  const [gallery, outreachGoal, impact, editions, outreach, prayers] = await Promise.all([getGallery(), getOutreachGoal(), getImpact(), getEditions(), getOutreach(), getPrayers()]);
  const prayed = prayers.reduce((n, p) => n + p.prayed_count, 0);
  const photos = gallery.filter((g) => g.tag === "outreach" && g.type === "image" && !g.src.includes("certificate"));

  return (
    <>
      <PageHero
        eyebrow="Outreach · James 1:27"
        title="Worship that reaches the community"
        intro="Our worship doesn't end when the night does. We mobilise funds and resources for orphans, widows, the aged, children with disabilities, unemployed youth and others in need."
        image="/images/gallery/outreach/potters-village-group.jpg"
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/give" className="btn-gold">Support an outreach</Link>
          <a href="#help" className="btn-outline">Ways to help</a>
        </div>
      </PageHero>

      <ImpactBand impact={impact} convocations={editions.length} outreaches={outreach.length} prayers={prayed} />

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading eyebrow="What we do" title="Love in action" />
            <ul className="mt-8 space-y-3 text-lg text-slate-700">
              {initiatives.map((i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2.5 size-2 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
                  {i}
                </li>
              ))}
            </ul>
            <blockquote className="mt-8 border-l-4 border-gold-500 pl-5 text-lg text-navy-900 italic">
              “Pure and undefiled religion before God and the Father is this: to visit orphans and widows in their trouble.”
              <span className="mt-1 block text-sm font-semibold text-sky-400 not-italic">James 1:27</span>
            </blockquote>
          </div>
          <div className="rounded-3xl bg-mist p-6 sm:p-8">
            <p className="eyebrow">Latest outreach</p>
            <h2 className="mt-2 text-2xl font-extrabold">The Potter&apos;s Village, December 2025</h2>
            <p className="mt-3 text-slate-600">
              The team visited The Potter&apos;s Village (Home) – Ghana with gifts and donations for the children, and was honoured with a certificate of appreciation.
            </p>
            <Image
              src="/images/gallery/outreach/potters-village-certificate.jpg"
              alt="Certificate of honour from The Potter's Village (Home) – Ghana, recognising TWC's donation, 26 December 2025"
              width={1154}
              height={836}
              sizes="(min-width:1024px) 40vw, 100vw"
              className="mt-6 w-full rounded-2xl border border-slate-200"
            />
          </div>
        </div>
      </section>

      {outreachGoal.active && (
      <section id="goal" className="scroll-mt-24 bg-mist py-16 sm:py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Help us get there" title="Our current outreach goal" />
          <div className="mt-8">
            <GoalTracker goal={outreachGoal} />
          </div>
        </div>
      </section>
      )}

      {photos.length > 0 && (
        <section className="border-t border-slate-100 py-16 sm:py-20">
          <div className="container-x">
            <SectionHeading eyebrow="Photos" title="From our outreaches" />
            <div className="mt-8">
              <GalleryGrid items={photos} />
            </div>
          </div>
        </section>
      )}

      <section id="help" className="smoke scroll-mt-24 py-16 text-white sm:py-24">
        <div className="container-x">
          <p className="eyebrow">Ways to help</p>
          <h2 className="mt-3 max-w-2xl text-3xl font-black text-white sm:text-4xl">Help us reach the next home, school and family</h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {ways.map((w) => (
              <li key={w.title} className="flex flex-col rounded-3xl border border-white/10 bg-white/5 p-7">
                <h3 className="text-2xl font-black text-white">{w.title}</h3>
                <p className="mt-3 flex-1 text-white/80">{w.text}</p>
                <Link href={w.href} className="btn-outline mt-6 self-start">
                  {w.cta}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
