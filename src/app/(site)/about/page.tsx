import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { conviction, initiatives } from "@/data/site";
import { getFounder, getTeam } from "@/lib/content";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Our vision, mission and beliefs: The Worship Convocation is an interdenominational ministry of young people hosting revivals of worship and prayer in Accra, Ghana, since 2023.",
  alternates: { canonical: "/about" },
};

const icons: Record<string, string> = {
  music: "M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  sliders: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z",
  users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm14 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z",
  camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2ZM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  megaphone: "M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Zm13-3a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14",
  hands: "M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0",
  flame: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.4 1.3 1.4 2.3 2.5 2.8Z",
  message: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z",
};

function TeamIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={icons[name] ?? icons.users} />
    </svg>
  );
}

export default async function AboutPage() {
  const [founder, team] = await Promise.all([getFounder(), getTeam()]);
  const teamHasHeads = team.some((t) => t.head);
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="A convocation of worshippers"
        intro="An interdenominational team of young people with one vision: periodic revivals in word and worship, and love in action for the less privileged."
        image="/images/gallery/journey/stage-lights-wide.jpg"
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

      {founder.name && founder.story.length > 0 && (
      <section className="bg-mist py-16 sm:py-24">
        <div className={`container-x grid gap-10 lg:items-center ${founder.photo ? "lg:grid-cols-[0.8fr_1.2fr]" : "max-w-3xl"}`}>
          {founder.photo && (
            <Image src={founder.photo} alt={founder.name} width={600} height={750} sizes="(min-width:1024px) 30vw, 100vw" className="aspect-[4/5] w-full max-w-sm rounded-3xl object-cover" />
          )}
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
      )}

      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="Meet the team"
            title="The people behind TWC"
            intro={`An interdenominational family of young people serving in ${team.length} departments.${teamHasHeads ? "" : " Photos and names of each department's head will be added soon."}`}
          />
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {team.map((t) => (
              <li key={t.name} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 transition-shadow hover:shadow-md">
                {t.photo ? (
                  <Image src={t.photo} alt={t.head || t.name} width={400} height={480} sizes="(min-width:1024px) 18vw, (min-width:640px) 30vw, 45vw" className="aspect-[5/6] w-full object-cover object-top" />
                ) : (
                  // Blank space kept for the head's photo until it is added in Admin > Site content.
                  <div className="flex aspect-[5/6] w-full flex-col items-center justify-center gap-2 bg-mist text-slate-300">
                    <svg viewBox="0 0 24 24" className="size-14" fill="currentColor" aria-hidden="true">
                      <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1c0-2.8-3.6-5-8-5Z" />
                    </svg>
                    <span className="text-xs font-semibold text-slate-400">Photo coming soon</span>
                  </div>
                )}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center gap-2 text-royal-700">
                    <TeamIcon name={t.icon} />
                    <h3 className="text-base leading-tight font-extrabold text-navy-950">{t.name}</h3>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">{t.description}</p>
                  <p className="mt-auto pt-3 text-sm font-semibold text-royal-700">{t.head || "Head: to be announced"}</p>
                </div>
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
