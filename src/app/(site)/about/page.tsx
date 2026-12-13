import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/PageHero";
import { ordinal } from "@/data/editions";
import { conviction } from "@/data/site";
import { getEditions, getFounder, getTeam } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "How The Worship Convocation began, every convocation since 2023, what we believe and the team behind it: an interdenominational ministry of young people in Accra, Ghana.",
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

// The venue's name without the address or GPS details.
const venueName = (v: string) => v.split(/[(,–]/)[0].trim();

export default async function AboutPage() {
  const [founder, team, editions] = await Promise.all([getFounder(), getTeam(), getEditions()]);
  const teamHasHeads = team.some((t) => t.head);
  const story = [...editions].sort((a, b) => a.year - b.year);
  return (
    <>
      {/* HERO */}
      <section className="relative isolate flex min-h-[70svh] items-center overflow-hidden bg-navy-950 text-white">
        <Image src="/images/gallery/journey/stage-lights-wide.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-70 grayscale" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/30 via-navy-950/50 to-navy-950/90" />
        <div className="container-x w-full py-20 text-center">
          <h1 className="headline text-6xl text-white sm:text-8xl lg:text-9xl">
            Our <span className="accent text-sky-300">story</span>
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-lg text-white/85 sm:text-xl">
            An interdenominational team of young people with one vision: revival in word and worship, and love in action for the less privileged.
          </p>
        </div>
      </section>

      {/* WHO WE ARE */}
      <section className="py-20 text-center sm:py-28">
        <div className="container-x mx-auto max-w-4xl">
          <p className="eyebrow">Who we are</p>
          <p className="headline mt-6 text-2xl text-navy-950 sm:text-4xl">{conviction.about[0]}</p>
        </div>
      </section>

      {/* THE STORY: one step per convocation */}
      <section className="bg-mist py-20 sm:py-28">
        <div className="container-x">
          <div className="text-center">
            <p className="eyebrow">The story</p>
            <h2 className="headline mt-4 text-4xl text-navy-950 sm:text-6xl">
              {story.length} nights, <span className="accent text-royal-600">one</span> conviction.
            </h2>
          </div>
          <ol className="mt-16 space-y-16 sm:space-y-24">
            {story.map((e, i) => (
              <li key={e.year} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                <Image
                  src={e.flyer}
                  alt={`${e.theme} flyer`}
                  width={1200}
                  height={2133}
                  sizes="(min-width:1024px) 40vw, 90vw"
                  className={`mx-auto aspect-[4/5] w-full max-w-md rounded-3xl object-cover object-top shadow-xl ${i % 2 ? "lg:order-2" : ""}`}
                />
                <div className={i % 2 ? "lg:order-1" : ""}>
                  <p className="font-display text-sm font-bold tracking-[0.2em] text-royal-600 uppercase">
                    {String(i + 1).padStart(2, "0")} · {e.year} · {ordinal(e.number)} convocation
                  </p>
                  <h3 className="mt-3 text-4xl text-navy-950 sm:text-5xl">
                    <span className="accent">{e.theme}</span>
                  </h3>
                  <p className="mt-2 font-display font-bold text-sky-500">
                    {e.scripture}
                    {e.tagline ? ` · ${e.tagline}` : ""}
                  </p>
                  <p className="mt-5 text-lg leading-relaxed text-slate-700">{e.summary}</p>
                  <p className="mt-3 text-sm text-slate-500">{venueName(e.venue)}</p>
                  <Link href={`/editions/${e.year}`} className="btn-ghost mt-6">
                    Relive {e.theme}
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* WHY TWC EXISTS */}
      <section className="bg-royal-700 py-20 text-center text-white sm:py-28">
        <div className="container-x mx-auto max-w-4xl">
          <p className="eyebrow text-sky-200">Why TWC exists</p>
          <p className="headline mt-6 text-3xl text-white sm:text-5xl">“{conviction.vision.text}”</p>
          <p className="mt-6 font-display font-bold text-gold-400">{conviction.vision.ref}</p>
        </div>
      </section>

      {/* WHAT WE BELIEVE */}
      <section className="relative -mt-12 rounded-t-[50%_4rem] bg-navy-950 py-20 text-white sm:-mt-16 sm:rounded-t-[50%_6rem] sm:py-28">
        <div className="container-x mx-auto max-w-4xl">
          <p className="eyebrow text-center text-sky-300">What we believe</p>
          <h2 className="headline mt-4 text-center text-4xl text-white sm:text-6xl">
            What the convocation is <span className="accent text-sky-300">for.</span>
          </h2>
          <ol className="mt-14 space-y-10">
            {conviction.beliefs.map((b, i) => (
              <li key={b.ref} className="grid grid-cols-[auto_1fr] gap-6 border-t border-white/10 pt-8">
                <span className="accent text-5xl leading-none text-gold-400 sm:text-6xl">{i + 1}</span>
                <div>
                  <p className="text-lg leading-relaxed text-white/90 sm:text-xl">{b.text}</p>
                  <p className="mt-2 text-sm font-bold text-sky-300">{b.ref}</p>
                </div>
              </li>
            ))}
          </ol>
          <details className="group mt-14 rounded-2xl bg-white/5 p-6">
            <summary className="cursor-pointer list-none font-display font-bold text-white">
              Our {conviction.objectives.length} objectives <span className="text-sky-300 group-open:hidden">(show)</span>
            </summary>
            <ol className="mt-5 grid gap-3 text-white/85 sm:grid-cols-2">
              {conviction.objectives.map((o, i) => (
                <li key={o} className="flex gap-3">
                  <span className="font-bold text-gold-400">{i + 1}.</span>
                  {o}
                </li>
              ))}
            </ol>
          </details>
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

      {/* CLOSING */}
      <section className="relative isolate overflow-hidden bg-navy-950 py-24 text-center text-white sm:py-32">
        <Image src="/images/hero/worship-crowd.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover opacity-50 grayscale" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/40 to-navy-950/85" />
        <div className="container-x">
          <p className="headline mx-auto max-w-4xl text-4xl text-white sm:text-6xl">
            <span className="accent">Come</span> and worship. <span className="accent">Serve</span> with us. <span className="accent text-sky-300">Give</span> to the work.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/events" className="btn-primary">Next convocation</Link>
            <Link href="/volunteer" className="btn-outline">Volunteer</Link>
            <Link href="/give" className="btn-gold">Give</Link>
          </div>
          <p className="mt-8 text-white/70">
            Our worship reaches beyond the night, too.{" "}
            <Link href="/outreach" className="font-semibold text-white underline underline-offset-4">See our outreach</Link>
          </p>
        </div>
      </section>
    </>
  );
}
