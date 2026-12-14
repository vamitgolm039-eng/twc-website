import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AddToCalendar } from "@/components/AddToCalendar";
import { Countdown } from "@/components/Countdown";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { NewsletterForm } from "@/components/NewsletterForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { experience } from "@/data/events";
import { watchIsOpen, getChurches, getEditions, getNextEvent, getOutreach, getPlaylist, getRegionCounts } from "@/lib/content";
import { GhanaMap } from "@/components/GhanaMap";
import { GetThere } from "@/components/GetThere";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Events & Activities",
  description:
    "Register free for the next Worship Convocation, and see everything TWC does: worship convocations, outreaches and donations across Accra, Ghana.",
  alternates: { canonical: "/events" },
};

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Accra",
  }).format(new Date(iso));

export default async function EventsPage() {
  const [ev, editions, activities, playlist] = await Promise.all([getNextEvent(), getEditions(), getOutreach(), getPlaylist()]);
  const [regionCounts, churches] = ev ? await Promise.all([getRegionCounts(ev.slug), getChurches(ev.slug)]) : [{}, { total: 0, named: [] }];
  const watchOpen = watchIsOpen(ev);
  const coming = Object.values(regionCounts).reduce((a, b) => a + b, 0);
  const last = editions[0];
  const worship = editions.map((e) => ({
    kind: "Worship convocation",
    title: `${e.theme} (TWC'${String(e.year).slice(2)})`,
    date: e.date,
    place: e.venue,
    summary: e.summary,
    image: e.flyer,
    href: `/editions/${e.year}`,
    worship: true,
  }));
  const outreach = activities.map((a) => ({ ...a, worship: false }));
  const groups = [
    {
      id: "worship",
      eyebrow: "Worship",
      title: "Worship convocations",
      intro: "Every night of worship and prayer TWC has held, newest first.",
      items: worship,
      bg: "",
    },
    {
      id: "outreach",
      eyebrow: "Outreach & donations",
      title: "Reaching the community",
      intro:
        "Our visits, donations and outreaches to homes, schools and families in need.",
      items: outreach,
      bg: "bg-mist",
    },
  ].map((g) => ({
    ...g,
    items: [...g.items].sort((x, y) => y.date.localeCompare(x.date)),
  })).filter((g) => g.items.length > 0);
  const day = (iso: string) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Africa/Accra",
    }).format(new Date(iso));

  const jsonLd = ev?.startsAt
    ? {
        "@context": "https://schema.org",
        "@type": "Event",
        name: ev.title,
        description: ev.description,
        startDate: ev.startsAt,
        endDate: ev.endsAt ?? undefined,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        location: {
          "@type": "Place",
          name: ev.venue,
          address: ev.venueMapQuery,
        },
        image: ev.flyer ? [`${site.url}${ev.flyer}`] : undefined,
        organizer: { "@type": "Organization", name: site.name, url: site.url },
        offers: {
          "@type": "Offer",
          price: ev.fee ?? 0,
          priceCurrency: "GHS",
          availability: "https://schema.org/InStock",
          url: `${site.url}/events`,
        },
        performer: ev.ministers.map((m) => ({ "@type": "Person", name: m })),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <PageHero
        eyebrow="Upcoming events"
        title={ev?.title ?? "The next convocation is coming"}
        image="/images/gallery/journey/stage-lights-wide.jpg"
        intro={
          ev?.description ??
          "The date, theme, venue and ministers for the next Worship Convocation will be announced here. Leave your email and we'll tell you first."
        }
      >
        {ev?.startsAt && (
          <div className="mt-8">
            <Countdown to={ev.startsAt} />
            <div className="mt-6">
              <AddToCalendar ev={ev} tone="dark" />
            </div>
          </div>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#register" className="btn-primary">
            {ev
              ? ev.startsAt
                ? "Register free"
                : "Register your interest"
              : "Get notified"}
          </a>
          <a href="#worship" className="btn-outline">
            Past convocations
          </a>
          <a href="#outreach" className="btn-outline">
            Outreach &amp; donations
          </a>
          <Link href="/invite" className="btn-outline">
            Invite a friend
          </Link>
        </div>
      </PageHero>

      {ev && (
        <section className="py-16 sm:py-24">
          <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <SectionHeading eyebrow="Event details" title={ev.theme} />
              {ev.scripture && (
                <p className="mt-2 font-display font-bold text-sky-400">
                  {ev.scripture}
                </p>
              )}
              <dl className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200">
                {[
                  ["Date", ev.startsAt ? fmt(ev.startsAt) : "To be announced"],
                  ["Time", ev.timeLabel],
                  ["Venue", ev.venue],
                  ["Entry", ev.fee ? `GH₵ ${ev.fee}` : "Free"],
                  [
                    "Ministers",
                    ev.ministers.length
                      ? ev.ministers.join(", ")
                      : "To be announced",
                  ],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="grid grid-cols-[6.5rem_1fr] gap-4 p-4"
                  >
                    <dt className="text-sm font-bold text-slate-500 uppercase">
                      {k}
                    </dt>
                    <dd className="text-navy-950">{v}</dd>
                  </div>
                ))}
              </dl>
              {ev.venue && <GetThere venue={ev.venue} query={ev.venueMapQuery} />}
              {ev.flyer && (
                <Image
                  src={ev.flyer}
                  alt={`${ev.title} flyer`}
                  width={1200}
                  height={1500}
                  className="mt-8 w-full max-w-sm rounded-2xl"
                />
              )}
            </div>

            <div
              id="register"
              className="scroll-mt-24 rounded-3xl border border-slate-200 p-6 shadow-sm sm:p-8"
            >
              <p className="eyebrow">Registration · free</p>
              <h2 className="mt-2 text-2xl font-extrabold">
                {ev.startsAt
                  ? "Register for the convocation"
                  : "Register your interest"}
              </h2>
              <p className="mt-2 mb-6 text-slate-600">
                It takes less than a minute. We&apos;ll email you a confirmation
                and any updates.
              </p>
              {ev.registrationOpen ? (
                <RegistrationForm eventSlug={ev.slug} eventTitle={ev.title} />
              ) : (
                <p className="rounded-xl bg-mist p-4 text-navy-950">
                  Registration is closed for this event.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {ev && (coming >= 10 || churches.total >= 5 || watchOpen) && (
        <section id="whos-coming" className="scroll-mt-24 border-t border-slate-100 bg-mist py-16 sm:py-20">
          <div className="container-x">
            {coming >= 10 && (
              <>
                <SectionHeading eyebrow="Who's coming" title="Worshippers from across Ghana" intro="Where the people who've registered are travelling from. Add your dot: register above." />
                <div className="mt-10">
                  <GhanaMap counts={regionCounts} />
                </div>
              </>
            )}
            {churches.total >= 5 && (
              <div className={coming >= 10 ? "mt-16" : ""}>
                <SectionHeading
                  eyebrow="Churches in the house"
                  title={`${churches.total} churches, one convocation`}
                  intro="People from all these churches have registered so far. Every denomination, one name lifted high."
                />
                {churches.named.length > 0 && (
                  <ul className="mt-8 flex flex-wrap gap-2">
                    {churches.named.map((c) => (
                      <li key={c.name} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-semibold text-navy-950">
                        {c.name}
                      </li>
                    ))}
                    {churches.total > churches.named.length && (
                      <li className="rounded-full bg-royal-700 px-4 py-1.5 text-sm font-semibold text-white">
                        + {churches.total - churches.named.length} more
                      </li>
                    )}
                  </ul>
                )}
              </div>
            )}
            {watchOpen && (
              <div className={`${coming >= 10 || churches.total >= 5 ? "mt-16" : ""} smoke flex flex-col items-start justify-between gap-6 rounded-3xl p-8 text-white sm:flex-row sm:items-center`}>
                <div>
                  <p className="eyebrow">Prayer watch</p>
                  <p className="mt-2 text-2xl font-extrabold text-white">Cover the night in prayer before it starts</p>
                  <p className="mt-2 text-white/80">Take a half-hour in the 24 hours before the convocation and pray from wherever you are.</p>
                </div>
                <Link href="/prayer#watch" className="btn-gold shrink-0">Pick a time to pray</Link>
              </div>
            )}
          </div>
        </section>
      )}

      {!ev && (
        <section id="register" className="scroll-mt-24 py-16 sm:py-24">
          <div className="container-x">
            <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 p-6 text-center shadow-sm sm:p-10">
              <p className="eyebrow">Details coming soon</p>
              <h2 className="mt-2 text-3xl font-extrabold">
                Be the first to know
              </h2>
              <p className="mx-auto mt-3 max-w-md text-slate-600">
                We&apos;ll email you the date, venue and ministers as soon as
                registration opens. Entry is always free.
              </p>
              <NewsletterForm className="mx-auto mt-6 max-w-md text-left" />
              <p className="mt-2 text-sm text-slate-500">
                Or follow{" "}
                <a
                  href={site.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-royal-700"
                >
                  {site.handle}
                </a>{" "}
                for updates.
              </p>
            </div>
          </div>
        </section>
      )}

      <section
        id="experience"
        className="smoke scroll-mt-20 py-16 text-white sm:py-24"
      >
        <div className="container-x">
          <p className="eyebrow">Experience &amp; expectations</p>
          <h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">
            A night of worship & prayer
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="rounded-3xl bg-white/5 p-7">
              <h3 className="text-xl font-bold text-white">What to expect</h3>
              <ul className="mt-4 space-y-3 text-white/85">
                {experience.expect.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-white/5 p-7">
              <h3 className="text-xl font-bold text-white">Schedule</h3>
              <ol className="mt-4 space-y-3">
                {experience.schedule.map((s) => (
                  <li key={s.time} className="grid grid-cols-[5rem_1fr] gap-3">
                    <span className="font-display font-bold text-sky-300">
                      {s.time}
                    </span>
                    <span className="text-white/85">{s.item}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-3xl bg-white/5 p-7">
              <h3 className="text-xl font-bold text-white">What to bring</h3>
              <ul className="mt-4 space-y-3 text-white/85">
                {experience.bring.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading eyebrow="FAQs" title="Questions people ask" />
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
            {experience.faqs.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-navy-950">
                  {f.q}
                  <span
                    className="text-xl text-sky-400 transition-transform group-open:rotate-45"
                    aria-hidden="true"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div id="activities" className="scroll-mt-24" />
      {groups.map((g) => (
        <section
          key={g.id}
          id={g.id}
          className={`scroll-mt-24 border-t border-slate-100 py-16 sm:py-24 ${g.bg}`}
        >
          <div className="container-x">
            <SectionHeading eyebrow={g.eyebrow} title={g.title} />
            <p className="mt-3 max-w-2xl text-slate-600">{g.intro}</p>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((t) => (
                <li
                  key={t.title + t.date}
                  className="flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white"
                >
                  <div className="relative aspect-[4/3] bg-mist">
                    <Image
                      src={t.image}
                      alt={t.title}
                      fill
                      sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw"
                      className={t.worship ? "object-contain" : "object-cover"}
                    />
                    <span
                      className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold ${t.worship ? "bg-navy-950 text-white" : "bg-gold-500 text-navy-950"}`}
                    >
                      {t.kind}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-sm font-semibold text-sky-400">
                      {day(t.date)}
                    </p>
                    <h3 className="mt-1 text-xl font-extrabold text-navy-950">
                      {t.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">{t.place}</p>
                    <p className="mt-3 line-clamp-3 flex-1 text-slate-600">
                      {t.summary}
                    </p>
                    {t.href && (
                      <Link
                        href={t.href}
                        className="mt-5 self-start font-bold text-royal-700"
                      >
                        {t.worship
                          ? "Ministers, videos & photos"
                          : "See the outreach"}{" "}
                        →
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      {(playlist.youtubeList || playlist.spotify) && (
        <section id="playlist" className="scroll-mt-24 py-16 sm:py-24">
          <div className="container-x">
            <SectionHeading eyebrow="Worship playlist" title={playlist.title || "Keep worshipping all week"} intro="Songs from our convocations, to worship with at home, on the road or at work." />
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
        </section>
      )}

      <section className="bg-mist py-14">
        <div className="container-x flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="eyebrow">Missed the last one?</p>
            <p className="mt-2 text-2xl font-extrabold text-navy-950">
              Relive {last.theme} ({last.year})
            </p>
          </div>
          <Link href={`/editions/${last.year}`} className="btn-ghost">
            See photos &amp; videos
          </Link>
        </div>
      </section>
    </>
  );
}
