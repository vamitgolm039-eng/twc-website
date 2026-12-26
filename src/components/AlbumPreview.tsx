import Image from "next/image";
import Link from "next/link";
import { albumCount, type Album } from "@/data/albums";

/** Six pictures from an album and one way in. Used on the homepage, the gallery and the edition page. */
export function AlbumPreview({ album, title, theme }: { album: Album; title: React.ReactNode; theme: string }) {
  const { photos, videos } = albumCount(album);
  return (
    <section className="bg-navy-950 py-16 text-white sm:py-24">
      <div className="container-x flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="headline text-4xl text-white! sm:text-6xl">{title}</h2>
          <p className="mt-4 text-lg text-white/75">{photos} photos and {videos} videos from {theme}, {album.year}.</p>
        </div>
        <Link href={`/albums/${album.year}`} className="btn-primary">Open the album</Link>
      </div>
      <Link href={`/albums/${album.year}`} aria-label={`Open the album: ${theme}, ${album.year}`} className="group mx-auto mt-10 grid max-w-[96rem] grid-flow-row-dense grid-cols-2 gap-2 px-2 sm:px-4 md:grid-cols-4 lg:gap-3 lg:px-6">
        {album.preview.map((t, i) => {
          const wide = t.w > t.h;
          return (
            <span key={t.src} className={`relative overflow-hidden rounded-xl bg-white/5 ${wide ? "col-span-2 aspect-[3/2] md:aspect-auto" : "aspect-[2/3]"}`}>
              <Image src={t.src} alt={t.alt} fill quality={85} sizes={wide ? "(min-width:768px) 50vw, 100vw" : "(min-width:768px) 25vw, 50vw"} className={`object-cover transition duration-700 group-hover:brightness-110 ${i === 0 || wide ? "" : "object-[50%_25%]"}`} />
            </span>
          );
        })}
      </Link>
    </section>
  );
}
