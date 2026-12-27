import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { TestimonyForm } from "@/components/TestimonyForm";
import { getEditions, getTestimonies } from "@/lib/content";
import { testimonyMedia } from "@/lib/testimony-media";

export const metadata: Metadata = {
  title: "Testimonies",
  description: "What God has done at The Worship Convocation: testimonies from worshippers, and a place to share your own in writing, audio or video.",
  alternates: { canonical: "/testimonies" },
};

export default async function TestimoniesPage() {
  const [testimonies, editions] = await Promise.all([getTestimonies(), getEditions()]);
  return (
    <>
      <PageHero
        eyebrow="Testimonies"
        title="What God has done"
        intro="“They triumphed over him by the blood of the Lamb and by the word of their testimony.” (Revelation 12:11)"
        image="/images/gallery/2025/twc25-88.jpg"
      >
        <a href="#share" className="btn-primary mt-8">Share your testimony</a>
      </PageHero>

      {testimonies.length > 0 ? (
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <ul className="columns-1 gap-5 md:columns-2 lg:columns-3">
              {testimonies.map((t) => {
                const m = testimonyMedia(t);
                return (
                <li key={t.id} className="mb-5 break-inside-avoid rounded-2xl bg-mist p-6 sm:p-8">
                  {m?.kind === "image" && (
                    <a href={m.src} target="_blank" rel="noopener noreferrer" className="mb-4 block overflow-hidden rounded-2xl border border-slate-200 bg-white" aria-label={`Open ${t.name}'s message full size`}>
                      <Image src={m.src} alt={`Screenshot of a testimony message from ${t.name}`} width={900} height={1200} sizes="(min-width:1024px) 30vw, (min-width:768px) 45vw, 90vw" quality={85} className="h-auto w-full" />
                    </a>
                  )}
                  {m?.kind === "video" && <video controls playsInline preload="metadata" src={m.src} aria-label={`${t.name}'s video testimony`} className="mb-4 max-h-[32rem] w-full rounded-2xl bg-navy-950" />}
                  {m?.kind === "audio" && (
                    <div className="mb-4 rounded-2xl bg-white p-4">
                      <p className="mb-2 text-sm font-bold text-navy-950">Listen to {t.name}</p>
                      <audio controls preload="metadata" src={m.src} aria-label={`${t.name}'s audio testimony`} className="w-full" />
                    </div>
                  )}
                  {t.body && <span className="font-display text-5xl leading-none font-black text-sky-400" aria-hidden="true">“</span>}
                  {m?.kind === "youtube" && (
                    <div className="mt-3 aspect-video overflow-hidden rounded-2xl bg-navy-950">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${m.id}`}
                        title={`${t.name}'s video testimony`}
                        loading="lazy"
                        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="size-full"
                      />
                    </div>
                  )}
                  {t.body && <p className="mt-2 whitespace-pre-line text-slate-700">{t.body}</p>}
                  {m?.kind === "link" && (
                    <a href={m.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 font-bold text-royal-700 hover:underline">
                      ▶ Watch the video testimony
                    </a>
                  )}
                  <p className="mt-5 font-bold text-navy-950">{t.name}</p>
                  {t.edition_year && <p className="text-sm text-slate-500">TWC {t.edition_year}</p>}
                </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : (
        <section className="pt-16 sm:pt-24">
          <div className="container-x text-center">
            <p className="mx-auto max-w-xl text-lg text-slate-600">Testimonies from our convocations will appear here. Has God touched your life at TWC? Be the first to share.</p>
          </div>
        </section>
      )}

      <section id="share" className="scroll-mt-24 py-16 sm:py-24">
        <div className="container-x">
          <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 p-6 shadow-sm sm:p-10">
            <p className="eyebrow">Share yours</p>
            <h2 className="mt-2 text-3xl font-extrabold">Tell us what God did</h2>
            <p className="mt-2 mb-8 text-slate-600">Healing, breakthrough, salvation, peace. Every testimony gives glory to God and builds someone&apos;s faith. Write it, record your voice or send a video. The team checks each one before it&apos;s published.</p>
            <TestimonyForm years={editions.map((e) => e.year)} />
          </div>
        </div>
      </section>
    </>
  );
}
