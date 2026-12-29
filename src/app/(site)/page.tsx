import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AlbumPreview } from "@/components/AlbumPreview";
import { AlbumShelf } from "@/components/AlbumShelf";
import { GalleryGrid } from "@/components/GalleryGrid";
import { BeyondTheNight } from "@/components/BeyondTheNight";
import { SectionHeading } from "@/components/PageHero";
import { getEditions, getGallery, getImpact, getNextEvent, getOutreach, getTestimonies, getWatch } from "@/lib/content";
import { Intro } from "@/components/Intro";
import { CopyButton } from "@/components/CopyButton";
import { EveryFace } from "@/components/EveryFace";
import { FindYourWay } from "@/components/FindYourWay";
import { HeroSlides } from "@/components/HeroSlides";
import { albumClips, albums } from "@/data/albums";
import { conviction, site } from "@/data/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" }).format(new Date(iso));

// The homepage is kept short on purpose: who TWC is, the journey so far and a few videos.
// Everything else (outreach, gallery, testimonies, prayer) has its own page in the menu.
export default async function Home() {
  const [next, editions, watch, impact, gallery, outreach, testimonies] = await Promise.all([getNextEvent(), getEditions(), getWatch(), getImpact(), getGallery(), getOutreach(), getTestimonies()]);
  // The photo beside "Who we are": the first one ticked "Show on Home" in the admin, or a default.
  const photo = gallery.find((g) => g.featured && g.type === "image" && !g.src.includes("/editions/")) ?? {
    src: "/images/gallery/journey/hand-raised-in-worship.jpg",
    alt: "A worshipper with a hand raised in worship",
    w: 580,
    h: 398,
  };
  // Every convocation side by side, oldest first: TWC is the story, not one night.
  const journey = [...editions].sort((a, b) => b.year - a.year);
  // The newest album, and four short videos from that night (not the invitations, which are over).
  const album = albums[0];
  const albumTheme = editions.find((e) => e.year === album.year)?.theme ?? "the convocation";
  const videos = albumClips(album, ["the-vibes", "gods-faithfulness", "holy-spirit-takes-over", "never-fails"]);
  const stats = [
    [String(editions.length), editions.length === 1 ? "Convocation" : "Convocations"],
    [impact.worshippers, "Worshippers"],
    [impact.volunteers, "Volunteers"],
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
      {/* FIRST SCREEN: what TWC is, in words that stay still while the photos change */}
      <HeroSlides
        photos={[
          { image: "/images/hero/congregation.jpg", position: "object-[50%_30%]" }, // the worshippers themselves
          { image: "/images/hero/worship-lights.jpg" }, // the stage lights
          { image: "/images/hero/hands-lifted.jpg", position: "object-[70%_40%]" }, // a full church, hands lifted
          { image: "/images/hero/one-voice.jpg", position: "object-[40%_25%]" }, // the choir
          { image: "/images/hero/in-the-crowd.jpg", position: "object-[45%_40%]" }, // from inside the crowd
        ]}
      >
        <p className="text-lg font-semibold text-sky-300">The Worship Convocation</p>
        <h1 className="headline mt-3 max-w-4xl text-5xl text-white sm:text-7xl lg:text-8xl">
          A free night of worship in <span className="accent text-sky-300">Accra</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
          Once a year, Christians from many churches come together to worship through the night. Everyone is welcome.
        </p>
        {next?.startsAt && <p className="mt-4 font-semibold text-gold-400">Next: {next.title}, {fmtDate(next.startsAt)}, {next.venue}</p>}
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="#find" className="btn-primary min-h-13 px-8 text-base">Find what you need</Link>
          {next?.registrationOpen ? (
            <Link href="/events#register" className="btn-outline min-h-13 px-8 text-base">Register free</Link>
          ) : (
            <Link href="#watch" className="btn-outline min-h-13 px-8 text-base">See what it is like</Link>
          )}
        </div>
      </HeroSlides>

      {/* WHERE TO GO: a picture button for each thing people come for */}
      <FindYourWay />

      {/* WHO WE ARE */}
      <section className="bg-mist py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading eyebrow="Who we are" title="Raising the banner of Christ through worship" />
            <p className="mt-5 text-lg leading-relaxed text-slate-600">{conviction.mission.text}</p>
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {stats.map(([n, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-serif text-4xl font-semibold text-royal-700">{n}</dd>
                  <dd className="mt-1 text-xs font-bold tracking-widest text-slate-500 uppercase">{l}</dd>
                </div>
              ))}
            </dl>
            <Link href="/about" className="btn-ghost mt-8">
              Our story
            </Link>
          </div>
          <Image
            src={photo.src}
            alt={photo.alt}
            width={photo.w}
            height={photo.h}
            sizes="(min-width:1024px) 45vw, 100vw"
            quality={85}
            className="aspect-[4/3] w-full rounded-2xl object-cover"
          />
        </div>
      </section>

      {/* EVERY CONVOCATION SO FAR, by its flyer */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading title="The journey so far" />
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
            {journey.map((e) => (
              <li key={e.year}>
                <Link href={`/editions/${e.year}`} className="group block overflow-hidden rounded-2xl bg-navy-950 text-white">
                  <Image src={e.flyer} alt={`${e.theme} flyer`} width={600} height={750} quality={85} sizes="(min-width:1024px) 260px, 50vw" className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
                  <span className="relative block bg-navy-950 p-4">
                    <span className="block text-sm font-semibold text-gold-400">{e.year}</span>
                    <span className="block font-serif text-xl leading-tight font-semibold">{e.theme}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* THE LATEST ALBUM */}
      <AlbumPreview album={album} theme={albumTheme} title={<>{albumTheme}, in <span className="accent text-sky-300">pictures</span></>} />

      {/* THE NIGHTS BEFORE IT */}
      <AlbumShelf editions={editions} skip={album.year} title={<>And the years <span className="accent text-sky-300">before it</span></>} />

      {/* VIDEOS */}
      {videos.length > 0 && (
        <section id="watch" className="scroll-mt-20 py-16 sm:py-24">
          <div className="container-x">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Watch" title="Moments from the convocation" />
              <Link href="/gallery" className="btn-ghost">More in the gallery</Link>
            </div>
            <div className="mt-10">
              <GalleryGrid items={videos} layout="row" />
            </div>
          </div>
        </section>
      )}

      {/* OUTREACH, PARTNERS AND TESTIMONIES */}
      <BeyondTheNight outreach={[...outreach].sort((a, b) => b.date.localeCompare(a.date))[0]} testimonies={testimonies} />

      {/* ONE CLOSING INVITATION */}
      <section className="py-16 sm:py-20">
        <div className="container-x mx-auto max-w-2xl text-center">
          <SectionHeading center title="Be part of TWC" intro="Serve on a team, or give to keep the convocation free for everyone and support our outreach." />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/volunteer" className="btn-primary">Volunteer</Link>
            <Link href="/give" className="btn-gold">Give</Link>
          </div>
          {/* Giving details right here, so nobody has to look for them */}
          <div className="mt-10 grid gap-4 text-left sm:grid-cols-2">
            <div className="rounded-2xl bg-mist p-6">
              <p className="eyebrow">{site.momo.network}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-3xl font-black text-royal-700 select-all">{site.momo.number}</p>
                <CopyButton value={site.momo.number} label="the MoMo number" />
              </div>
            </div>
            <div className="rounded-2xl bg-mist p-6">
              <p className="eyebrow">{site.bank.bank} · {site.bank.branch}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-3xl font-black text-royal-700 select-all">{site.bank.accountNumber}</p>
                <CopyButton value={site.bank.accountNumber} label="the bank account number" />
              </div>
              <p className="mt-1 text-sm text-slate-600">{site.bank.accountName}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT (moved here from the top menu, which now has "Partner with us") */}
      <section id="contact" className="scroll-mt-20 bg-mist py-14">
        <div className="container-x flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <div>
            <h2 className="text-2xl font-black sm:text-3xl">Talk to us</h2>
            <p className="mt-2 text-slate-600">
              Call <a href={`tel:${site.phoneIntl}`} className="font-bold whitespace-nowrap text-royal-700 hover:underline">{site.phoneDisplay}</a> or email{" "}
              <a href={`mailto:${site.email}`} className="font-bold break-all text-royal-700 hover:underline">{site.email}</a>
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn-primary">WhatsApp</a>
            <Link href="/contact" className="btn-ghost">Send a message</Link>
          </div>
        </div>
      </section>

      {/* EVERY FACE: last on the page, to play with. Scroll from one photo out to all of them */}
      <EveryFace />
    </>
  );
}
