import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AddToCalendar } from "@/components/AddToCalendar";
import { Countdown } from "@/components/Countdown";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SectionHeading } from "@/components/PageHero";
import { ordinal } from "@/data/editions";
import { getEditions, getGallery, getImpact, getNextEvent, getOutreach, getOutreachGoal, getPlaylist, getPrayers, getTestimonies, getWatch } from "@/lib/content";
import { ImpactBand } from "@/components/ImpactBand";
import { QuickActions } from "@/components/QuickActions";
import { PrayerWall } from "@/components/PrayerWall";
import { GalleryGrid } from "@/components/GalleryGrid";
import { Intro } from "@/components/Intro";
import { GoalTracker } from "@/components/GoalTracker";
import { altarLivestream } from "@/data/gallery";
import { conviction, partners, site } from "@/data/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" }).format(new Date(iso));

export default async function Home() {
  const [next, editions, watch, gallery, allTestimonies, goal, impact, outreach, prayers, playlist] = await Promise.all([
    getNextEvent(),
    getEditions(),
    getWatch(),
    getGallery(),
    getTestimonies(),
    getOutreachGoal(),
    getImpact(),
    getOutreach(),
    getPrayers(),
    getPlaylist(),
  ]);
  const prayed = prayers.reduce((n, p) => n + p.prayed_count, 0);
  const latest = editions[0];
  // Photos ticked "Show on Home" in the admin; otherwise a selection from the latest years.
  const featured = gallery.filter((g) => g.featured && g.type === "image");
  const preview = (featured.length ? featured : gallery.filter((g) => g.type === "image" && (g.tag === "2025" || g.tag === "journey"))).slice(0, 8);
  const testimonies = allTestimonies.slice(0, 3);
  const shorts = gallery.filter((g) => g.type === "youtube" && g.w < g.h).filter((_, i) => i % 2 === 0).slice(0, 12);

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
      {/* HERO */}
      <section className="smoke relative isolate overflow-hidden">
        <Image src="/images/hero/worship-crowd.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-bottom opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-950/30 via-navy-950/60 to-navy-950" />
        <div className="container-x grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:py-28">
          <div>
            <p className="eyebrow">{next ? "Next convocation" : "Interdenominational worship & prayer · Accra"}</p>
            <h1 className="mt-4 text-4xl leading-[1.05] font-black text-white sm:text-6xl">
              {next?.title ?? site.name}
            </h1>
            {!next && (
              <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-4 py-1.5 text-sm font-semibold text-gold-400">
                <span className="size-2 animate-pulse rounded-full bg-gold-500" aria-hidden="true" />
                Next convocation: details coming soon
              </p>
            )}
            <p className="mt-5 max-w-xl text-lg text-white/80">
              {next?.startsAt
                ? `${fmtDate(next.startsAt)} · ${next.venue}`
                : "An interdenominational all-night gathering of worship and prayer in Accra, Ghana. Four convocations since 2023, and the altar is still burning. Get notified the moment the next date is announced."}
            </p>
            {next?.startsAt && (
              <div className="mt-8">
                <Countdown to={next.startsAt} />
                <div className="mt-6">
                  <AddToCalendar ev={next} tone="dark" />
                </div>
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              {next ? (
                <Link href="/events#register" className="btn-primary">
                  Register free
                </Link>
              ) : (
                <a href="#newsletter" className="btn-primary">
                  Get notified
                </a>
              )}
              <a href="#watch" className="btn-outline">
                Watch The Altar
              </a>
              <Link href="/invite" className="btn-outline">
                Invite a friend
              </Link>
            </div>
          </div>
          <div className="relative mx-auto hidden w-full max-w-sm lg:block">
            <div className="absolute -inset-4 rounded-[2rem] bg-sky-400/20 blur-2xl" aria-hidden="true" />
            <Image src="/images/brand/logo.png" alt="" width={696} height={461} className="relative w-full" />
          </div>
        </div>
      </section>

      <QuickActions hasEvent={!!next} />

      {/* CONVICTION */}
      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading eyebrow="Our conviction" title="Raising the banner of Christ through worship" />
            <p className="mt-5 text-lg leading-relaxed text-slate-600">{conviction.mission.text}</p>
            <blockquote className="mt-6 border-l-4 border-gold-500 pl-5 text-lg text-navy-900 italic">
              “{conviction.vision.text}”
              <span className="mt-1 block text-sm font-semibold text-sky-400 not-italic">{conviction.vision.ref}</span>
            </blockquote>
            <dl className="mt-8 grid grid-cols-3 gap-4 text-center">
              {[
                [String(editions.length), "Convocations"],
                [impact.worshippers || "–", "Worshippers"],
                [String(site.founded), "Founded"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-2xl bg-mist px-1.5 py-4 sm:p-4">
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-display text-2xl font-black text-royal-700 sm:text-3xl">{n}</dd>
                  <dd className="mt-1 text-[10px] font-semibold tracking-normal text-slate-600 uppercase sm:text-xs">{l}</dd>
                </div>
              ))}
            </dl>
            <Link href="/about" className="btn-ghost mt-8">
              About us
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Image src="/images/gallery/journey/hand-raised-in-worship.jpg" alt="A worshipper with a hand raised in worship" width={580} height={398} className="row-span-2 h-full w-full rounded-2xl object-cover" />
            <Image src="/images/gallery/2025/praise-with-handkerchiefs.jpg" alt="Worshippers singing with handkerchiefs raised" width={481} height={316} className="h-full w-full rounded-2xl object-cover" />
            <Image src="/images/gallery/journey/stage-lights-wide.jpg" alt="The stage lit in blue" width={592} height={382} className="h-full w-full rounded-2xl object-cover" />
          </div>
        </div>
      </section>

      {/* LATEST EDITION */}
      <section className="smoke py-16 text-white sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <Image src={latest.flyer} alt={`${latest.theme} flyer`} width={1200} height={2133} sizes="(min-width:1024px) 35vw, 90vw" className="mx-auto w-full max-w-xs rounded-2xl shadow-2xl shadow-black/40" />
          <div>
            <p className="eyebrow">Latest edition · {ordinal(latest.number)} convocation</p>
            <h2 className="mt-3 text-4xl font-black text-white sm:text-5xl">{latest.theme}</h2>
            <p className="mt-2 font-display text-lg font-bold text-sky-300">
              {latest.scripture} · {latest.tagline}
            </p>
            <p className="mt-5 text-lg text-white/80">{latest.summary}</p>
            <p className="mt-6 text-sm font-semibold tracking-wide text-white/60 uppercase">Ministers</p>
            <p className="mt-2 text-white/90">{[...latest.ministers, ...latest.alsoMinistering].join(" · ")}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/editions/${latest.year}`} className="btn-primary">
                Relive {latest.theme}
              </Link>
              <Link href="/editions" className="btn-outline">
                All editions
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Gallery" title="Moments at the altar" />
            <Link href="/gallery" className="btn-ghost">View gallery</Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {preview.map((g, i) => (
              <li key={g.src} className={i === 0 ? "col-span-2 row-span-2" : ""}>
                <Image src={g.src} alt={g.alt} width={g.w} height={g.h} sizes="(min-width:640px) 25vw, 50vw" className="aspect-square h-full w-full rounded-xl object-cover" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ImpactBand impact={impact} convocations={editions.length} outreaches={outreach.length} prayers={prayed} />

      {/* OUTREACH */}
      <section className="smoke py-16 text-white sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="eyebrow">Outreach · James 1:27</p>
            <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">Worship that reaches the community</h2>
            <p className="mt-5 text-lg text-white/80">
              Beyond the altar, we serve the less privileged: orphans, widows, the aged, children with disabilities and young people in need.
              School fees, donations, blood drives and medical screening are part of who we are.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/outreach" className="btn-gold">See our outreach</Link>
              <Link href="/give" className="btn-outline">Support an outreach</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Image src="/images/gallery/outreach/potters-village-group.jpg" alt="TWC team with the children of The Potter's Village" width={390} height={257} sizes="(min-width:1024px) 45vw, 100vw" className="col-span-2 w-full rounded-2xl object-cover" />
            <Image src="/images/gallery/outreach/children-with-gifts.jpg" alt="Children receiving gifts" width={386} height={257} sizes="(min-width:1024px) 22vw, 50vw" className="h-full w-full rounded-2xl object-cover" />
            <Image src="/images/gallery/outreach/presenting-donations.jpg" alt="Presenting donations at The Potter's Village" width={387} height={258} sizes="(min-width:1024px) 22vw, 50vw" className="h-full w-full rounded-2xl object-cover" />
          </div>
        </div>
        {goal.active && (
          <div className="container-x mt-12">
            <GoalTracker goal={goal} tone="dark" />
          </div>
        )}
      </section>

      {/* WATCH */}
      <section id="watch" className="scroll-mt-20 bg-mist py-16 sm:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Watch"
              title={watch.youtubeId ? watch.title || "Watch now" : "Relive The Altar"}
              intro={watch.youtubeId ? "Plus clips from our convocations." : "The full livestream of TWC'26, plus clips from our convocations."}
            />
            <a href={site.socials.youtube} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              Subscribe on YouTube
            </a>
          </div>
          <div className="mt-10 aspect-video overflow-hidden rounded-2xl bg-navy-950 shadow-xl">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${watch.youtubeId || altarLivestream.youtubeId}`}
              title={watch.youtubeId ? watch.title || "The Worship Convocation on YouTube" : altarLivestream.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="size-full"
            />
          </div>
          <div className="mt-10">
            <GalleryGrid items={shorts} layout="strip" />
          </div>
          {(playlist.youtubeList || playlist.spotify) && (
            <div className="mt-14">
              <SectionHeading eyebrow="Worship playlist" title={playlist.title || "Keep the altar burning all week"} intro="Songs from our convocations, to worship with at home, on the road or at work." />
              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                {playlist.youtubeList && (
                  <div className="aspect-video overflow-hidden rounded-2xl bg-navy-950 shadow-xl">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/videoseries?list=${playlist.youtubeList}`}
                      title="TWC worship playlist on YouTube"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="size-full"
                    />
                  </div>
                )}
                {playlist.spotify && (
                  <iframe
                    src={playlist.spotify}
                    title="TWC worship playlist on Spotify"
                    loading="lazy"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    className="h-[352px] w-full rounded-2xl lg:h-full lg:min-h-[352px]"
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIES */}
      {testimonies.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <SectionHeading eyebrow="Testimonies" title="What God has done" center />
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {testimonies.map((t) => (
                <li key={t.id} className="flex flex-col rounded-3xl bg-mist p-7">
                  <span className="font-display text-5xl leading-none font-black text-sky-400" aria-hidden="true">“</span>
                  <p className="mt-2 line-clamp-[8] text-slate-700">{t.body}</p>
                  <p className="mt-auto pt-5 font-bold text-navy-950">{t.name}</p>
                  {t.edition_year && <p className="text-sm text-slate-500">TWC {t.edition_year}</p>}
                </li>
              ))}
            </ul>
            <div className="mt-10 text-center">
              <Link href="/testimonies" className="btn-ghost">Read more &amp; share yours</Link>
            </div>
          </div>
        </section>
      )}

      {/* PRAYER WALL */}
      <section className="bg-mist py-16 sm:py-24">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Prayer Wall" title="Pray with someone today" intro="Share what you're trusting God for, and stand with others in prayer." />
            <Link href="/prayer#ask" className="btn-primary">Share a prayer request</Link>
          </div>
          <div className="mt-10">
            <PrayerWall prayers={prayers} limit={3} />
          </div>
          {prayers.length > 3 && (
            <div className="mt-4 text-center">
              <Link href="/prayer#wall" className="btn-ghost">See the whole wall</Link>
            </div>
          )}
        </div>
      </section>

      {/* PARTNERS */}
      <section className="border-y border-slate-100 py-14">
        <div className="container-x">
          <p className="text-center font-display text-xs font-bold tracking-[0.25em] text-slate-500 uppercase">Our partners</p>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
            {partners.media.map((p) => (
              <li key={p.name}>
                <Image src={p.logo} alt={p.name} width={480} height={300} className="h-12 w-auto object-contain sm:h-14" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* GIVE CTA */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <div className="smoke relative overflow-hidden rounded-3xl px-6 py-12 text-center sm:px-12 sm:py-16">
            <p className="eyebrow">Partner with us</p>
            <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-black text-white sm:text-4xl">Help us keep the altar burning</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/80">
              Your giving keeps the convocation free for everyone and supports our outreach to orphans, widows and the less privileged (James 1:27).
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/give" className="btn-gold">Give now</Link>
              <Link href="/partners" className="btn-outline">Become a partner</Link>
            </div>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section id="newsletter" className="scroll-mt-20 pb-20">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <SectionHeading eyebrow="Newsletter" title="Be the first to know" intro="Dates, ministers and updates for the next convocation, straight to your inbox." center />
            <NewsletterForm className="mx-auto mt-8 max-w-lg text-left" />
          </div>
        </div>
      </section>
    </>
  );
}
