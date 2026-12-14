import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ordinal } from "@/data/editions";
import { getEdition, getEditions } from "@/lib/content";
import { site } from "@/data/site";

type Props = { params: Promise<{ year: string }> };

export async function generateStaticParams() {
  return (await getEditions()).map((e) => ({ year: String(e.year) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = await getEdition(Number((await params).year));
  if (!e) return {};
  return {
    title: `I was at ${e.theme}`,
    description: `Your card for ${e.theme}, the ${ordinal(e.number)} Worship Convocation (${e.year}). Save it and share it on your status.`,
    alternates: { canonical: `/recap/${e.year}` },
  };
}

// "I was there": a ready-made card for a WhatsApp status or Instagram story after each convocation.
export default async function RecapPage({ params }: Props) {
  const e = await getEdition(Number((await params).year));
  if (!e) notFound();
  const card = `/recap/${e.year}/status.png`;
  const share = `I was at ${e.theme}, the ${ordinal(e.number)} Worship Convocation 🙌 ${site.url}/recap/${e.year}`;
  return (
    <section className="smoke py-16 text-white sm:py-24">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={card} alt={`"I was there" card for ${e.theme}`} width={1080} height={1920} className="mx-auto w-full max-w-xs rounded-3xl shadow-2xl ring-1 ring-white/10" />
        <div>
          <p className="eyebrow">{e.year} · {ordinal(e.number)} convocation</p>
          <h1 className="mt-3 text-4xl font-black text-white sm:text-6xl">You were there.</h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">
            Save your card for {e.theme} and put it on your WhatsApp status or Instagram story. Every share invites someone to the next convocation.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={card} download={`TWC-${e.year}-I-was-there.png`} className="btn-primary">Save my card</a>
            <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer" className="btn-outline">Share on WhatsApp</a>
          </div>
          <p className="mt-8 text-white/70">
            <Link href={`/editions/${e.year}`} className="font-semibold text-white underline underline-offset-4">Relive {e.theme}</Link>
            {" · "}
            <Link href="/watch" className="font-semibold text-white underline underline-offset-4">Watch the videos</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
