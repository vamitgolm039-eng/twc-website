// One album per convocation: photos and videos from the night, told minister by minister.
// To add another year, add another entry to `albums` below (files go in public/images/albums/<year>/).
//
// 2026 source: TWC's own TikTok and Instagram posts from The Altar (November and December 2026).
// Ministers are named from TWC's captions; clips TWC posted without a name keep TWC's own words.
import { pastAlbums } from "@/data/albums-past";
import type { GalleryItem } from "@/data/gallery";

/** "full" is one photo across the whole page, "big" a 2x2 square, "wide" two tiles side by side, otherwise one tile.
    focus: which part of the photo to keep when it is cut to fit, e.g. "40% 50%". */
export type AlbumTile = GalleryItem & { size?: "full" | "big" | "wide"; focus?: string };
export type AlbumChapter = { id: string; name: string; line?: string; tiles: AlbumTile[]; verse?: { text: string; from: string } };
export type Album = {
  year: number;
  /** The colour of that night, used in small touches on its pages. */
  accent: string;
  cover: { src: string; alt: string; focus?: string };
  /** Photos used to introduce the album on other pages (the first one is shown large). */
  preview: AlbumTile[];
  livestream?: { youtubeId: string; title: string };
  /** Full ministrations on YouTube. */
  sets?: { youtubeId: string; title: string; length: string }[];
  chapters: AlbumChapter[];
};

type Shape = "tall" | "wide" | "4:5" | "3:4";
const sizes: Record<Shape, [number, number]> = { tall: [1200, 1800], wide: [1800, 1200], "4:5": [1440, 1800], "3:4": [1350, 1800] };

const p = (file: string, alt: string, opts: { shape?: Shape; big?: boolean; focus?: string } = {}): AlbumTile => {
  const [w, h] = sizes[opts.shape ?? "tall"];
  return {
    src: `/images/albums/2026/${file}.jpg`,
    alt,
    w,
    h,
    tag: "2026",
    type: "image",
    size: opts.big ? "big" : opts.shape === "wide" ? "wide" : undefined,
    focus: opts.focus,
  };
};

const v = (file: string, alt: string, wide = false): AlbumTile => ({
  src: `/videos/2026/night/${file}.mp4`,
  poster: `/videos/2026/night/${file}.jpg`,
  alt,
  w: wide ? 768 : 576,
  h: wide ? 576 : 1024,
  tag: "2026",
  type: "video",
  size: wide ? "wide" : undefined,
});

// In every chapter the tiles add up to full rows of four (full = 8, big = 4, wide = 2, the rest = 1, a verse = 2),
// so the mosaic never has gaps, on a phone or a computer.
const altar: AlbumChapter[] = [
  {
    id: "team-eternity-ghana",
    name: "Team Eternity Ghana",
    tiles: [
      p("eternity-13", "Team Eternity Ghana leading worship at The Altar", { big: true }),
      v("eternity-worship", "Team Eternity Ghana leads the house into worship"),
      p("eternity-06", "A Team Eternity Ghana vocalist singing"),
      p("eternity-12", "Team Eternity Ghana ministering under gold light"),
      v("eternity-praise", "Praise with Team Eternity Ghana"),
      p("eternity-01", "Singing with an open hand, Team Eternity Ghana"),
      p("eternity-16", "Team Eternity Ghana in front of the colour-washed screen"),
      v("the-other-night", "The other night with Team Eternity Ghana"),
      p("eternity-11", "Team Eternity Ghana in purple light"),
    ],
  },
  {
    id: "the-band",
    name: "The band",
    line: "The hands behind the sound.",
    tiles: [
      p("eternity-15", "Saxophones and trumpet at The Altar", { shape: "wide" }),
      p("eternity-09", "On the bass guitar"),
      p("eternity-05", "On the saxophone"),
      p("eternity-10", "On the congas"),
      p("eternity-02", "On the keys"),
      p("eternity-08", "On the drums", { shape: "wide" }),
    ],
  },
  {
    id: "isaiah-fosu-kwakye",
    name: "Ps. Isaiah Fosu-Kwakye Jnr",
    tiles: [
      p("isaiah-01", "Ps. Isaiah Fosu-Kwakye Jnr with one hand raised"),
      p("isaiah-04", "Ps. Isaiah Fosu-Kwakye Jnr singing, eyes closed"),
      p("isaiah-07", "Ps. Isaiah Fosu-Kwakye Jnr in worship", { big: true }),
      p("isaiah-02", "Ps. Isaiah Fosu-Kwakye Jnr ministering"),
      p("isaiah-06", "Ps. Isaiah Fosu-Kwakye Jnr on stage"),
    ],
  },
  {
    id: "kweku-teye",
    name: "Kweku Teye",
    tiles: [
      p("teye-09", "Kweku Teye with both hands lifted", { big: true }),
      p("teye-06", "Kweku Teye and the singers beneath the name of Jesus", { shape: "wide" }),
      p("teye-02", "Kweku Teye singing"),
      p("teye-11", "Kweku Teye close to the front"),
      p("teye-03", "Kweku Teye reaching upward"),
      p("teye-07", "Kweku Teye on stage"),
      v("never-fails", "Wrapped in a love that never fails and grace that never ends"),
      v("thank-you-lord", "No words can fully express our gratitude. Thank you, Lord"),
    ],
  },
  {
    id: "kofi-owusu-peprah",
    name: "Kofi Owusu Peprah",
    tiles: [
      p("peprah-07", "Kofi Owusu Peprah and the house beneath the names of Jesus", { shape: "wide" }),
      p("peprah-06", "Kofi Owusu Peprah singing to the crowd", { big: true }),
      p("peprah-01", "Kofi Owusu Peprah worshipping among the people"),
      p("peprah-08", "Kofi Owusu Peprah with a hand in the air", { shape: "4:5" }),
    ],
  },
  {
    id: "enuonyam",
    name: "Enuonyam",
    tiles: [
      p("enuonyam-01", "Enuonyam singing at The Altar", { big: true }),
      p("enuonyam-07", "Enuonyam with an outstretched hand"),
      p("enuonyam-03", "Enuonyam looking up as she sings"),
      p("enuonyam-04", "Enuonyam on stage"),
      p("enuonyam-11", "Enuonyam in violet light"),
    ],
  },
  {
    id: "joa",
    name: "JOA",
    tiles: [
      p("joa-10", "JOA singing with a raised hand", { shape: "wide" }),
      p("joa-01", "JOA ministering at The Altar", { big: true }),
      p("joa-04", "JOA in a still moment"),
      p("joa-07", "JOA with hands lifted"),
    ],
  },
  {
    id: "elvis-bentil",
    name: "Elvis Bentil",
    tiles: [
      p("bentil-01", "Elvis Bentil pointing out to the crowd", { big: true }),
      p("bentil-08", "Elvis Bentil in front of the bright screen", { shape: "wide" }),
      p("bentil-05", "Elvis Bentil singing over the front row"),
      p("bentil-10", "Elvis Bentil ministering"),
    ],
  },
  {
    id: "brian-kuffour",
    name: "Brian Kuffour",
    tiles: [
      v("kuffour-live", "Brian Kuffour live at The Altar"),
      p("kuffour-02", "Brian Kuffour with an outstretched arm"),
      p("kuffour-03", "Brian Kuffour singing with all he has", { big: true }),
      p("kuffour-04", "Brian Kuffour pointing to heaven"),
      p("kuffour-06", "Brian Kuffour singing with the people at the front"),
    ],
  },
  {
    id: "ps-newton",
    name: "Ps. Newton",
    tiles: [
      p("newton-09", "Ps. Newton with a hand raised", { shape: "4:5", big: true }),
      p("newton-05", "Ps. Newton stretching a hand over the people, in black and white", { shape: "4:5" }),
      p("newton-07", "Ps. Newton speaking to the front row", { shape: "4:5" }),
      p("newton-02", "Ps. Newton seen from the crowd", { shape: "4:5" }),
      p("newton-10", "Prayer among the people", { shape: "4:5" }),
    ],
  },
  {
    id: "stevebryte-makafui",
    name: "Stevebryte Makafui",
    verse: { text: "Where worship becomes surrender.", from: "Genesis 22:9-14" },
    tiles: [
      p("stevebryte-02", "Stevebryte Makafui ministering at The Altar", { shape: "3:4", big: true }),
      p("stevebryte-01", "Stevebryte Makafui singing", { shape: "3:4" }),
      v("holy-spirit-takes-over", "When the Holy Spirit takes over"),
    ],
  },
  {
    id: "the-people",
    name: "The people",
    line: "Many churches, one altar. Were you there?",
    tiles: [
      p("newton-08", "Hands on hearts at the front of the church", { shape: "wide" }),
      v("gods-faithfulness", "When we look back, all we see is God's faithfulness"),
      v("the-vibes", "The vibes at TWC are always unmatched"),
      v("a-week-ago", "A week after The Altar: thank You, Jesus", true),
      p("bentil-04", "The front row singing and clapping", { shape: "wide" }),
      v("deserves-a-replay", "Some moments deserve a replay"),
      v("fresh-energy", "May every moment be filled with fresh energy"),
      p("kuffour-07", "Worshippers singing behind Brian Kuffour", { shape: "wide" }),
      p("kuffour-10", "Prayer for the people at the front"),
      p("peprah-04", "Lost in worship, in black and white", { shape: "4:5" }),
      p("teye-05", "A bow in worship", { shape: "wide" }),
    ],
  },
];

const find = (file: string) => altar.flatMap((c) => c.tiles).find((t) => t.src.endsWith(`/${file}.jpg`) || t.src.endsWith(`/${file}.mp4`))!;

export const albums: Album[] = [
  {
    year: 2026,
    accent: "#6cc0ff",
    cover: { src: "/images/albums/2026/peprah-07.jpg", alt: "The house worshipping beneath the names of Jesus at The Altar", focus: "45% 30%" },
    preview: ["peprah-07", "isaiah-07", "enuonyam-01", "teye-09", "bentil-04", "eternity-13"].map(find),
    livestream: { youtubeId: "aRdu6I8Tb5I", title: "The full night of The Altar" },
    chapters: altar,
  },
  ...pastAlbums,
];

export const getAlbum = (year: number) => albums.find((a) => a.year === year);

/** The short clips of an album, for the "Watch" row on the homepage. */
export const albumClips = (a: Album, files: string[]) =>
  files.map((f) => a.chapters.flatMap((c) => c.tiles).find((t) => t.src.endsWith(`/${f}.mp4`))).filter((t) => t !== undefined);
