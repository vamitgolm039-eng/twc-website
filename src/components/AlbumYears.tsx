import Link from "next/link";
import { albums } from "@/data/albums";

/** The years side by side: jump straight from one album to another. */
export function AlbumYears({ current }: { current: number }) {
  return (
    <nav aria-label="Albums by year">
      <ul className="flex flex-wrap gap-x-6 gap-y-1 sm:gap-x-8">
        {albums.map((a) => (
          <li key={a.year}>
            <Link
              href={`/albums/${a.year}`}
              aria-current={a.year === current ? "page" : undefined}
              className="flex min-h-11 items-center border-b-2 border-transparent text-lg font-semibold text-white/75 hover:text-white aria-[current=page]:border-current aria-[current=page]:text-(--year) sm:text-xl"
              style={{ "--year": a.accent } as React.CSSProperties}
            >
              {a.year}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
