import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { CopyButton } from "@/components/CopyButton";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { donationPhotos } from "@/data/partner-photos";
import { partners, site } from "@/data/site";
import { getEditions, getGallery, getOutreach } from "@/lib/content";

export const metadata: Metadata = {
  title: "Partner with us",
  description: "Partner with The Worship Convocation in cash or in kind, and see what your support does: donations, outreach and free nights of worship in Accra.",
  alternates: { canonical: "/partners" },
};

// Partnership is strictly giving, in cash or in kind. Media, ministry and other enquiries go through the contact page.
const ways = [
  {
    title: "Partner in cash",
    text: "A one-off or regular gift towards the venue, sound, lights, stage, livestream and our outreach to the less privileged, so entry stays free for every worshipper.",
    points: ["Bank transfer or MTN Mobile Money", "One-off or monthly", "Sponsor a convocation or an outreach"],
  },
  {
    title: "Partner in kind",
    text: "Items and services instead of money: whatever the night or an outreach needs.",
    points: ["Equipment, printing and branding", "Refreshments, water and transport", "Medical supplies, food and items for outreaches"],
  },
];

// The Potter's Village donation, told in three steps.
const steps = [
  { photo: "/images/gallery/outreach/potters-village-27.jpg", alt: donationPhotos[0].alt, title: "Partners give", text: "Food, drinks and supplies are gathered and taken to the home." },
  { photo: "/images/gallery/outreach/potters-village-30.jpg", alt: donationPhotos[1].alt, title: "We take it there ourselves", text: "Our volunteers spend the day with the children and share what was given by hand." },
  { photo: "/images/gallery/outreach/potters-village-23.jpg", alt: "The TWC team receiving a certificate at The Potter's Village", title: "You see where it went", text: "Every outreach is photographed, so partners can see what their giving did." },
];

const day = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));

export default async function PartnersPage() {
  const [editions, gallery, outreach] = await Promise.all([getEditions(), getGallery(), getOutreach()]);
  const shown = new Set([...donationPhotos, { src: "/images/gallery/outreach/potters-village-certificate.jpg" }].map((p) => p.src));
  const photos = [...donationPhotos, ...gallery.filter((g) => g.tag === "outreach" && g.type === "image" && !shown.has(g.src))];
  // Partners whose logo is already shown above this line are not thanked twice ("Sunny FM" is the "Sunny 88.7 FM" logo).
  const logos = partners.media.map((p) => p.name.split(" ")[0]);
  const thanksAlso = partners.pastMedia.filter((p) => !logos.includes(p.split(" ")[0]));
  return (
    <>
      <PageHero
        eyebrow="Partner with us"
        title="See what your giving does"
        intro="TWC is free to attend and run by young volunteers. Partners make every convocation, livestream and outreach possible. Here is what that looks like."
        image="/images/gallery/outreach/potters-village-27.jpg"
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#enquire" className="btn-primary">Become a partner</a>
          <a href="#photos" className="btn-outline">See the photos</a>
          <Link href="/partner-pack" className="btn-outline">Partnership pack</Link>
          <a href={`tel:${site.phoneIntl}`} className="btn-outline">Call {site.phoneDisplay}</a>
        </div>
      </PageHero>

      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Where your gift goes" title="From your hands to theirs" intro="This is our donation to The Potter's Village (Home) – Ghana on 26 December 2025." />
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Image src={s.photo} alt={s.alt} width={1600} height={1066} sizes="(min-width:768px) 32vw, 100vw" quality={85} className="aspect-[3/2] w-full rounded-2xl object-cover" />
                <h3 className="mt-5 text-xl font-extrabold">{i + 1}. {s.title}</h3>
                <p className="mt-2 text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-mist py-16 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading eyebrow="On record" title="Received and acknowledged" />
            <ul className="mt-8 space-y-6">
              {outreach.map((a) => (
                <li key={a.title + a.date} className="border-l-4 border-gold-500 pl-5">
                  <p className="text-sm font-semibold text-slate-500">{day(a.date)}</p>
                  <p className="text-lg font-bold text-navy-950">{a.title}</p>
                  <p className="mt-1 text-slate-600">{a.summary}</p>
                </li>
              ))}
            </ul>
            <Link href="/outreach" className="btn-ghost mt-8">More about our outreach</Link>
          </div>
          <Image src="/images/gallery/outreach/potters-village-certificate.jpg" alt="Certificate of honour from The Potter's Village (Home) – Ghana, recognising TWC's donation, 26 December 2025" width={1154} height={836} sizes="(min-width:1024px) 45vw, 100vw" quality={85} className="w-full rounded-2xl border border-slate-200 bg-white" />
        </div>
      </section>

      <section id="photos" className="scroll-mt-24 py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Photos" title="What partners made possible" intro="Donation day at The Potter's Village, and our Heart Serve workshop. Tap a photo to see it full size." />
          <div className="mt-10">
            <GalleryGrid items={photos} />
          </div>
        </div>
      </section>

      <section className="border-t border-slate-100 py-16 sm:py-24">
        <div className="container-x">
          <ul className="grid gap-4 rounded-2xl bg-mist p-6 text-center sm:grid-cols-3 sm:p-8">
            {[
              [`${editions.length}`, "Convocations since 2023"],
              ["2,000+", "Worshippers gathered"],
              ["Live", "Streamed on YouTube"],
            ].map(([n, l]) => (
              <li key={l}>
                <p className="font-serif text-4xl font-semibold text-royal-700 sm:text-5xl">{n}</p>
                <p className="mt-1 text-xs font-bold tracking-widest text-slate-500 uppercase">{l}</p>
              </li>
            ))}
          </ul>

          <div className="mt-16 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div>
              <SectionHeading eyebrow="Ways to partner" title="In cash or in kind" />
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {ways.map((w) => (
                  <li key={w.title} className="rounded-2xl border border-slate-200 p-6">
                    <h3 className="text-xl font-extrabold">{w.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{w.text}</p>
                    <ul className="mt-4 space-y-2 text-sm text-slate-700">
                      {w.points.map((pt) => (
                        <li key={pt} className="flex gap-2">
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-slate-600">
                Partners are acknowledged on our flyers, on stage, in the livestream and on this website.
              </p>
            </div>
            <Image src="/images/editions/2026-partner-with-us.jpg" alt="Partner with us: Fidelity Bank 1050901268015, MoMo 053 885 0032" width={1024} height={1280} sizes="(min-width:1024px) 40vw, 100vw" className="mx-auto w-full max-w-md rounded-2xl shadow-xl" />
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 py-14">
        <div className="container-x">
          <p className="text-center font-display text-xs font-bold tracking-[0.25em] text-slate-500 uppercase">Our partners</p>
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
            {[...partners.ministry, ...partners.media].map((p) => (
              <li key={p.name}>
                <Image src={p.logo} alt={p.name} width={480} height={300} className="h-14 w-auto object-contain sm:h-16" />
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center text-sm text-slate-500">
            With thanks also to past media partners {thanksAlso.join(", ")}.
          </p>
        </div>
      </section>

      <section id="enquire" className="scroll-mt-24 py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-slate-200 p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-extrabold">Partnership enquiry</h2>
            <p className="mt-2 mb-6 text-slate-600">
              Tell us about you or your organisation and what you&apos;d like to give, in cash or in kind. We&apos;ll get back to you.
              For anything else, please use the <Link href="/contact" className="font-semibold text-royal-700 underline">contact page</Link>.
            </p>
            <ContactForm variant="partner" />
          </div>
          <aside className="smoke self-start rounded-2xl p-6 sm:p-8 text-white">
            <h2 className="text-xl font-bold text-white">Give directly</h2>
            <dl className="mt-5 space-y-3 text-white/85">
              <div><dt className="text-xs font-bold tracking-widest text-sky-300 uppercase">Bank</dt><dd>{site.bank.bank}, {site.bank.branch}</dd></div>
              <div><dt className="text-xs font-bold tracking-widest text-sky-300 uppercase">Account name</dt><dd>{site.bank.accountName}</dd></div>
              <div><dt className="text-xs font-bold tracking-widest text-sky-300 uppercase">Account number</dt><dd className="flex flex-wrap items-center justify-between gap-2 font-display text-lg font-bold text-white">{site.bank.accountNumber}<CopyButton dark value={site.bank.accountNumber} label="the bank account number" /></dd></div>
              <div><dt className="text-xs font-bold tracking-widest text-sky-300 uppercase">{site.momo.network}</dt><dd className="flex flex-wrap items-center justify-between gap-2 font-display text-lg font-bold text-white">{site.momo.number}<CopyButton dark value={site.momo.number} label="the MoMo number" /></dd></div>
            </dl>
            <Link href="/give" className="btn-gold mt-6">More ways to give</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
