import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { albums } from "@/data/albums";
import { getEditions } from "@/lib/content";

export const metadata: Metadata = {
  title: "Albums",
  description: "Every Worship Convocation since 2023, in photos and videos: The Altar, El Bethel, Dunamis and More than Worship.",
  alternates: { canonical: "/albums" },
};

/** Each year fills the screen and stays in place while the year before it slides over the top, like prints on a pile. */
export default async function AlbumsPage() {
  const editions = await getEditions();
  return (
    <div className="bg-navy-950 text-white">
      <h1 className="sr-only">Albums from every Worship Convocation</h1>
      {albums.map((a, i) => {
        const e = editions.find((x) => x.year === a.year);
        return (
          <Link
            key={a.year}
            href={`/albums/${a.year}`}
            aria-label={`Open the ${a.year} album: ${e?.theme ?? "The Worship Convocation"}`}
            className="group sticky top-16 isolate flex h-[calc(100svh-4rem)] min-h-[30rem] lg:top-20 lg:h-[calc(100svh-5rem)] items-end overflow-hidden bg-navy-950 focus-visible:outline-offset-[-6px]"
          >
            <Image src={a.cover.src} alt="" fill priority={i === 0} quality={85} sizes="100vw" style={{ objectPosition: a.cover.focus }} className="-z-20 object-cover transition duration-1000 group-hover:scale-[1.02]" />
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/45 to-navy-950/25" />
            <span className="container-x flex flex-col items-start gap-6 pb-10 sm:pb-14">
              <span className="block">
                <span className="block text-[7rem] leading-[0.8] font-light tracking-tighter sm:text-[13rem] lg:text-[15rem]" style={{ color: a.accent }}>{a.year}</span>
                <span className="mt-4 block font-serif text-4xl leading-none font-semibold italic sm:text-6xl">{e?.theme ?? "The Worship Convocation"}</span>
                <span className="mt-4 block text-lg text-white/85">{e?.scripture}</span>
              </span>
              <span className="btn-outline group-hover:bg-white group-hover:text-navy-950">Open the album</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
