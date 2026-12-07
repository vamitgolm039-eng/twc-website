import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { conviction, founder, initiatives, team } from "@/data/site";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Our vision, mission and beliefs: The Worship Convocation is an interdenominational ministry of young people hosting revivals of worship and prayer in Accra, Ghana, since 2023.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="A convocation of worshippers"
        intro="An interdenominational team of young people with one vision: periodic revivals in word and worship, and love in action for the less privileged."
        image="/images/gallery/2025/stage-lights-wide.jpg"
      />

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-5 text-lg leading-relaxed text-slate-700">
            <SectionHeading eyebrow="Who we are" title="The Worship Convocation" />
            {conviction.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <Image src="/images/gallery/2025/lost-in-worship.jpg" alt="A worshipper lost in worship before the stage" width={374} height={245} sizes="(min-width:1024px) 40vw, 100vw" className="w-full rounded-2xl object-cover" />
        </div>
      </section>

      <section className="smoke py-16 text-white sm:py-24">
        <div className="container-x">
          <p className="eyebrow">Our conviction</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {[
              { title: "Vision", ...conviction.vision },
              { title: "Mission", ...conviction.mission },
            ].map((c) => (
              <article key={c.title} className="rounded-3xl border border-white/10 bg-white/5 p-8">
                <h2 className="text-3xl font-black text-white">{c.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-white/85">{c.text}</p>
                {c.ref && <p className="mt-4 font-display font-bold text-sky-300">{c.ref}</p>}
              </article>
            ))}
          </div>

          <h2 className="mt-16 text-3xl font-black text-white">What we believe the convocation is for</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {conviction.beliefs.map((b) => (
              <li key={b.ref} className="rounded-2xl bg-white/5 p-6">
                <p className="text-white/85">{b.text}</p>
                <p className="mt-2 text-sm font-bold text-gold-400">{b.ref}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Our objectives" title="What we are pursuing" />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {conviction.objectives.map((o, i) => (
              <li key={o} className="flex gap-4 rounded-2xl bg-mist p-5">
                <span className="font-display text-2xl font-black text-sky-400">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-slate-700">{o}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-mist py-16 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="flex aspect-[4/5] w-full max-w-sm items-center justify-center rounded-3xl bg-navy-900 text-center text-sm text-white/60">
            {founder.photo ? (
              <Image src={founder.photo} alt={founder.name} width={600} height={750} className="size-full rounded-3xl object-cover" />
            ) : (
              <span className="px-6">TODO: Founder&apos;s photo</span>
            )}
          </div>
          <div>
            <SectionHeading eyebrow="Our founder's story" title={founder.name} />
            <p className="mt-1 font-semibold text-sky-400">{founder.role}</p>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-slate-700">
              {founder.story.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="The team" title="The people behind TWC" />
          <ul className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
            {team.map((m, i) => (
              <li key={i}>
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-navy-900 text-xs text-white/50">
                  {m.photo ? <Image src={m.photo} alt={m.name} width={400} height={400} className="size-full object-cover" /> : "TODO: photo"}
                </div>
                <p className="mt-3 font-bold text-navy-950">{m.name}</p>
                <p className="text-sm text-slate-500">{m.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="smoke py-16 text-white sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">Social responsibility · James 1:27</p>
            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">Worship that reaches the community</h2>
            <ul className="mt-6 space-y-2 text-white/85">
              {initiatives.map((i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-2 size-2 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
                  {i}
                </li>
              ))}
            </ul>
            <Link href="/give" className="btn-gold mt-8">Support our outreach</Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Image src="/images/gallery/outreach/potters-village-group.jpg" alt="TWC team with the children of The Potter's Village" width={390} height={257} className="col-span-2 w-full rounded-2xl" />
            <Image src="/images/gallery/outreach/children-with-gifts.jpg" alt="Children receiving gifts" width={386} height={257} className="w-full rounded-2xl" />
            <Image src="/images/gallery/outreach/presenting-donations.jpg" alt="Presenting donations" width={387} height={258} className="w-full rounded-2xl" />
          </div>
        </div>
      </section>
    </>
  );
}
