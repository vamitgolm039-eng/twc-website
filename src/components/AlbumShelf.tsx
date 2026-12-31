import Image from "next/image";
import Link from "next/link";
import { albums } from "@/data/albums";
import type { Edition } from "@/data/editions";

/** The albums standing side by side like doors. On a computer, the one under the mouse opens wider (quick: a little faster). */
export function AlbumShelf({ editions, title, skip, quick }: { editions: Edition[]; title: React.ReactNode; skip?: number; quick?: boolean }) {
  const shown = albums.filter((a) => a.year !== skip);
  return (
    <section className="bg-navy-950 py-16 text-white sm:py-24">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <h2 className="headline text-4xl text-white! sm:text-6xl">{title}</h2>
        <Link href="/albums" className="btn-outline">All albums</Link>
      </div>
      <ul className="mx-auto mt-10 flex max-w-[96rem] flex-col gap-2 px-2 sm:px-4 md:h-[34rem] md:flex-row lg:gap-3 lg:px-6">
        {shown.map((a) => (
          <li key={a.year} className={`h-56 min-w-0 transition-[flex-grow] md:h-auto md:flex-1 md:focus-within:grow-[1.8] md:hover:grow-[1.8] ${quick ? "duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" : "duration-700 ease-out"}`}>
            <Link href={`/albums/${a.year}`} className="group relative isolate flex size-full items-end overflow-hidden rounded-xl bg-white/5">
              <Image src={a.cover.src} alt="" fill quality={85} sizes="(min-width:768px) 60vw, 100vw" style={{ objectPosition: a.cover.focus }} className="-z-20 object-cover transition duration-700 group-hover:brightness-110" />
              <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent" />
              <span className="block p-5 sm:p-6">
                <span className="block text-lg font-semibold" style={{ color: a.accent }}>{a.year}</span>
                <span className="mt-1 block font-serif text-3xl leading-none font-semibold italic lg:text-4xl">{editions.find((e) => e.year === a.year)?.theme ?? a.year}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
