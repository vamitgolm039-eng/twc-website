import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Countdown } from "@/components/Countdown";
import { ordinal } from "@/data/editions";
import { getEditions, getGallery, getImpact, getNextEvent, getWatch } from "@/lib/content";
import { Intro } from "@/components/Intro";
import { conviction } from "@/data/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" }).format(new Date(iso));

const Arrow = () => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

// The homepage is short on purpose: a few big statements, then the menu pages carry the rest.
export default async function Home() {
  const [next, editions, watch, impact, gallery] = await Promise.all([getNextEvent(), getEditions(), getWatch(), getImpact(), getGallery()]);
  // The photo behind "One night. One voice.": the first one ticked "Show on Home" in the admin, or a default.
  const photo = gallery.find((g) => g.featured && g.type === "image" && !g.src.includes("/editions/")) ?? {
    src: "/images/gallery/journey/hand-raised-in-worship.jpg",
    alt: "A worshipper with a hand raised in worship",
  };
  // Every convocation side by side, oldest first: TWC is the story, not one night.
  const journey = [...editions].sort((a, b) => a.year - b.year);
  const joinHref = "/events#register";
  const stats = [
    [String(editions.length), editions.length === 1 ? "convocation" : "convocations"],
    [impact.worshippers, "worshippers"],
    [impact.volunteers, "volunteers"],
  ].filter(([n]) => n);

  return (
    <>
      {!watch.live && <Intro />}
      {/* LIVE NOW (Admin > Site content > "We're live") */}
      {watch.live && watch.youtubeId && (
        <section id="live" className="bg-ink py-8 text-white sm:py-12">
          <div className="container-x">
            <p className="flex items-center gap-2 font-display text-sm font-black tracking-widest text-red-400 uppercase">
              <span className="size-2.5 animate-pulse rounded-full bg-red-500" aria-hidden="true" /> Live now
            </p>
            <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">{watch.title || "Join us live"}</h2>
            <div className="mt-6 aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${watch.youtubeId}?autoplay=1&mute=1`}
                title={watch.title || "The Worship Convocation live"}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="size-full"
              />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/prayer#ask" className="btn-primary">Send a prayer request</Link>
              <Link href="/give" className="btn-gold">Give</Link>
            </div>
          </div>
        </section>
      )}
      {/* HERO: one big line over a black-and-white worship photo */}
      <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-center overflow-hidden bg-navy-950 text-white">
        <Image src="/images/hero/worship-crowd.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-bottom opacity-75 grayscale" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/30 via-navy-950/40 to-navy-950/90" />
        <div className="container-x w-full py-20 text-center">
          <p className="eyebrow text-sky-300">Interdenominational worship &amp; prayer · Accra</p>
          <h1 className="headline mx-auto mt-6 max-w-5xl text-5xl text-white sm:text-7xl lg:text-[6.5rem]">
            A convocation of <span className="accent text-sky-300">worshippers.</span>
          </h1>
          {next?.startsAt && (
            <div className="mt-10 flex flex-col items-center">
              <Countdown to={next.startsAt} />
            </div>
          )}
          <div className="mt-10 flex items-center justify-center gap-2">
            <Link href={joinHref} className="btn-primary px-8">
              {next ? "Register free" : "Join us"}
            </Link>
            <Link href={joinHref} aria-label={next ? "Register free" : "Join us"} className="flex size-12 items-center justify-center rounded-full bg-royal-600 text-white transition hover:bg-royal-500">
              <Arrow />
            </Link>
          </div>

          {/* Next convocation card: floats bottom-left on large screens (the WhatsApp button sits bottom-right) */}
          <div className="mx-auto mt-12 flex max-w-sm items-center gap-5 rounded-3xl bg-white/95 p-4 text-left text-navy-950 shadow-2xl lg:absolute lg:bottom-8 lg:left-8 lg:mt-0">
            <Image src="/images/brand/logo.png" alt="" width={696} height={461} className="size-20 shrink-0 rounded-full bg-navy-950 object-contain p-2 sm:size-24" />
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-royal-600 uppercase">Next convocation</p>
              <p className="mt-1 font-serif text-xl leading-tight">{next?.title ?? "Details coming soon"}</p>
              <p className="text-sm text-slate-600">{next?.startsAt ? fmtDate(next.startsAt) : "Be the first to know"}</p>
              <Link href="/events" className="mt-2 inline-flex rounded-full border border-navy-950/30 px-4 py-1.5 text-sm font-semibold hover:bg-navy-950 hover:text-white">
                {next ? "Details & registration" : "Get notified"}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* STATEMENT BAND */}
      <section className="bg-royal-700 pt-20 pb-32 text-center text-white sm:pt-24 sm:pb-40">
        <div className="container-x">
          <p className="headline mx-auto max-w-4xl text-3xl text-white sm:text-5xl">
            Many churches. <span className="accent text-gold-400">One</span> Name lifted high.
          </p>
          <p className="mt-6 text-lg text-white/80">“O come, let us worship and bow down.” Psalm 95:6</p>
        </div>
      </section>

      {/* WHAT WE DO: rises over the blue band on a curve */}
      <section className="relative -mt-20 rounded-t-[50%_5rem] bg-navy-950 pt-20 pb-20 text-center text-white sm:-mt-24 sm:rounded-t-[50%_7rem] sm:pt-28 sm:pb-28">
        <div className="container-x mx-auto max-w-4xl">
          <p className="eyebrow text-sky-300">What we do</p>
          <p className="headline mt-6 text-2xl text-white sm:text-4xl">{conviction.mission.text}</p>
          <p className="mx-auto mt-6 max-w-xl text-white/70">
            {stats.map(([n, l]) => `${n} ${l}`).join(" · ")} since {journey[0]?.year}, and young people from every denomination serving together.
          </p>
          <Link href="/about" className="btn-outline mt-10">
            Read our story
          </Link>
        </div>
      </section>

      {/* BIG WORDS OVER A PHOTO */}
      <section className="relative isolate flex min-h-[55vh] items-center overflow-hidden bg-navy-950">
        <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="-z-20 object-cover object-[50%_30%] grayscale" />
        <div className="absolute inset-0 -z-10 bg-navy-950/55" />
        <p className="accent container-x w-full text-center text-6xl leading-[0.95] text-white sm:text-8xl lg:text-[9rem]">
          One night.
          <br />
          <span className="text-sky-300">One voice.</span>
        </p>
      </section>

      {/* THE JOURNEY: every edition */}
      <section className="bg-mist py-20 sm:py-28">
        <div className="container-x">
          <div className="text-center">
            <p className="eyebrow">The journey so far</p>
            <h2 className="headline mt-4 text-4xl text-navy-950 sm:text-6xl">
              {editions.length} convocations, <span className="accent text-royal-600">one</span> story.
            </h2>
          </div>
          <ul className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {journey.map((e) => (
              <li key={e.year}>
                <Link href={`/editions/${e.year}`} className="group block h-full overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-xl">
                  <Image src={e.flyer} alt={`${e.theme} flyer`} width={1200} height={2133} sizes="(min-width:1024px) 22vw, 45vw" className="aspect-[4/5] w-full object-cover object-top" />
                  <div className="p-4 sm:p-5">
                    <p className="text-xs font-bold tracking-widest text-royal-600 uppercase">
                      {ordinal(e.number)} · {e.year}
                    </p>
                    <h3 className="mt-1 text-lg text-navy-950 sm:text-xl">{e.theme}</h3>
                    <p className="mt-1 text-sm text-slate-500">{e.scripture}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-12 text-center">
            <Link href="/editions" className="btn-ghost">All editions</Link>
          </div>
        </div>
      </section>

      {/* BE PART OF IT */}
      <section className="relative isolate -mt-10 overflow-hidden rounded-t-[50%_4rem] bg-navy-950 py-24 text-center text-white sm:rounded-t-[50%_6rem] sm:py-32">
        <Image src="/images/gallery/outreach/potters-village-group.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover opacity-50" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/40 to-navy-950/80" />
        <div className="container-x">
          <p className="accent text-6xl text-white sm:text-8xl">Be part of it.</p>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/85">Serve on a team, or give to keep the convocation free for everyone and support our outreach.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/volunteer" className="btn-primary">Volunteer</Link>
            <Link href="/give" className="btn-gold">Give</Link>
          </div>
        </div>
      </section>
    </>
  );
}
