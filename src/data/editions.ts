// Past convocations. Source: proposal ("The journey so far 2023, 2024 & 2025") and 2026 flyers.
// Starter content: once imported into Supabase (Admin > Editions), the admin dashboard is the source of truth.

export type Edition = {
  year: number;
  number: number; // 1st, 2nd, ...
  theme: string;
  scripture: string;
  tagline?: string;
  date: string; // ISO date
  time: string;
  venue: string;
  ministers: string[];
  alsoMinistering: string[];
  ministerPhotos: Record<string, string>; // minister name -> photo
  flyer: string;
  summary: string;
  highlights: string[]; // filled in from /admin; hidden when empty
  videos: { title: string; src: string; poster: string }[];
  youtube: string[]; // YouTube video IDs (livestreams, full sets, messages)
};

/** YouTube clips posted before the 2026 night (30 September to 27 October): adverts, previews and invitations.
    They are shown under "Promos & invitations", never under "Ministrations". */
export const promoClips = new Set([
  "OogNiW5Enmc", "9lOmbSuL2Eo", "6vDXjUTptAA", "6ttMnIBfbn4", "J-lCKJ35024", "rsTU1vz7WS0",
  "Ml-9NImXVDs", "BQg2qjfuBv0", "3DlOVhGoVcI", "-aFhQC4KjN8", "gWVl1rbKp3Y", "7h0xrikaDPc", "KYq7AmfwkGE",
]);

export const editions: Edition[] = [
  {
    year: 2026,
    number: 4,
    theme: "The Altar",
    scripture: "Genesis 22:9-14",
    tagline: "Where worship becomes surrender",
    date: "2026-11-06",
    time: "Friday, 8 PM – 5 AM",
    venue: "Trinity Baptist Church – The Oasis (opposite UPSA), Accra",
    ministers: [
      "Ps. Isaiah Fosu-Kwakye Jnr",
      "Ps. Newton",
      "Kofi Owusu Peprah",
      "Kweku Teye",
      "Enuonyam",
      "JOA",
      "Team Eternity Ghana",
    ],
    // Ministers: main TWC'26 flyer. Also ministering: second TWC'26 flyer and "Guest Minister" promos on YouTube.
    ministerPhotos: {
      "Fruit of the Spirit Choir": "/images/ministers/fruit-of-the-spirit-choir.jpg",
      "Ps. Isaiah Fosu-Kwakye Jnr": "/images/ministers/2026/isaiah-fosu-kwakye-jnr.jpg",
      "Kofi Owusu Peprah": "/images/ministers/2026/kofi-owusu-peprah.jpg",
      "Team Eternity Ghana": "/images/ministers/2026/team-eternity-ghana.jpg",
      // Official portraits supplied by the team (December 2026).
      "Ps. Newton": "/images/ministers/2026/ps-newton.jpg",
      "Kweku Teye": "/images/ministers/2026/kweku-teye.jpg",
      "Enuonyam": "/images/ministers/2026/enuonyam.jpg",
      "JOA": "/images/ministers/2026/joa.jpg",
      "Brian Kuffour": "/images/ministers/2026/brian-kuffour.jpg",
      // Cut from TWC's own "Guest Minister" YouTube Shorts for TWC'26; replace with proper portraits when supplied.
      "Elvis Bentil": "/images/ministers/2026/elvis-bentil.jpg",
      "AJ Arjarquah": "/images/ministers/2026/aj-arjarquah.jpg",
      "Chris Appau": "/images/ministers/2026/chris-appau.jpg",
      "Stevebryte Makafui": "/images/ministers/2026/stevebryte-makafui.jpg",
    },
    alsoMinistering: ["AJ Arjarquah", "Brian Kuffour", "Elvis Bentil", "Chris Appau", "Stevebryte Makafui", "Fruit of the Spirit Choir"],
    flyer: "/images/editions/2026-flyer.jpg",
    summary:
      "The fourth edition gathered worshippers at Trinity Baptist Church, The Oasis, opposite UPSA, for an all-night altar of worship, prayer and surrender. Entry was free, and the night was streamed live on YouTube.",
    highlights: [],
    videos: [
      { title: "POV: Gen Z's take over The Altar", src: "/videos/2026/gen-z-take-over-the-altar.mp4", poster: "/videos/2026/gen-z-take-over-the-altar.jpg" },
      { title: "Stevebryte Makafui invites you", src: "/videos/2026/invitation-stevebryte-makafui.mp4", poster: "/videos/2026/invitation-stevebryte-makafui.jpg" },
      { title: "An invitation to The Altar", src: "/videos/2026/invitation-1.mp4", poster: "/videos/2026/invitation-1.jpg" },
      { title: "Jacquelyn Oforiwaa-Amanfo invites you", src: "/videos/2026/invitation-2.mp4", poster: "/videos/2026/invitation-2.jpg" },
      { title: "Stevebryte Makafui: “I'll be there, be there too”", src: "/videos/2026/promo-5.mp4", poster: "/videos/2026/promo-5.jpg" },
      { title: "Team Eternity Ghana, guest ministers at The Altar", src: "/videos/2026/promo-6.mp4", poster: "/videos/2026/promo-6.jpg" },
    ],
    youtube: ["aRdu6I8Tb5I"],
  },
  {
    year: 2025,
    number: 3,
    theme: "El Bethel",
    scripture: "Genesis 35:1-7",
    date: "2025-11-07",
    time: "Friday, 8 PM – 5 AM",
    venue: "Victory Presbyterian Church, Adenta (GPS: GD-017-1473)",
    ministers: [
      "Ps. Isaiah Fosu-Kwakye Jnr",
      "Brian Kuffour",
      "Rose Makafui",
      "Perez Musik",
      "Sandra Boakye-Duah",
      "Luigi Maclean",
      "Elvis Bentil",
      "Stevebryte Makafui",
    ],
    alsoMinistering: ["Sarah Blay", "Shelter Elinam Adeti", "Jaydex", "The Lifted Music (TLM)", "Dennis Darkwa"],
    // Reusing their TWC'26 portraits until photos from this edition are supplied.
    ministerPhotos: {
      "Rose Makafui": "/images/ministers/rose-makafui.jpg",
      "Sarah Blay": "/images/ministers/sarah-blay.jpg",
      "Shelter Elinam Adeti": "/images/ministers/shelter-elinam-adeti.jpg",
      "Jaydex": "/images/ministers/jaydex.jpg",
      "Dennis Darkwa": "/images/ministers/dennis-darkwa.jpg",
      "The Lifted Music (TLM)": "/images/ministers/the-lifted-music.jpg",
      "Sandra Boakye-Duah": "/images/ministers/sandra-boakye-duah.jpg",
      "Perez Musik": "/images/ministers/perez-musik.jpg",
      "Luigi Maclean": "/images/ministers/luigi-maclean.jpg",
      "Ps. Isaiah Fosu-Kwakye Jnr": "/images/ministers/2026/isaiah-fosu-kwakye-jnr.jpg",
      "Brian Kuffour": "/images/ministers/2026/brian-kuffour.jpg",
      "Elvis Bentil": "/images/ministers/2026/elvis-bentil.jpg",
      "Stevebryte Makafui": "/images/ministers/2026/stevebryte-makafui.jpg",
    },
    flyer: "/images/editions/2025-flyer.jpg",
    summary:
      "El Bethel called worshippers back to the house of God for a night of worship, prayer and surrender at Victory Presbyterian Church, Adenta.",
    highlights: [],
    videos: [{ title: "An invitation to El Bethel", src: "/videos/2025/invitation-el-bethel.mp4", poster: "/videos/2025/invitation-el-bethel.jpg" }],
    youtube: [],
  },
  {
    year: 2024,
    number: 2,
    theme: "Dunamis",
    scripture: "Acts 16:25",
    date: "2024-11-01",
    time: "Friday, 8 PM – 4 AM",
    venue: "Victory Presbyterian Church, Adenta Frafraha (GPS: GD-017-1473)",
    ministers: ["Kweku Teye", "Brian Kuffour", "Siisi Baidoo", "Sandra Boakye-Duah", "Ama Glow", "Perez Musik"],
    alsoMinistering: ["Vivi Adjei", "Angela Hayford", "Victory Voices", "Rose Makafui", "Ekow-Theophilus Acquah", "Stevebryte Makafui", "Charles Dada"],
    // Reusing their TWC'26 portraits until photos from this edition are supplied.
    ministerPhotos: {
      "Rose Makafui": "/images/ministers/rose-makafui.jpg",
      "Victory Voices": "/images/ministers/victory-voices.jpg",
      "Ekow-Theophilus Acquah": "/images/ministers/ekow-theophilus-acquah.jpg",
      "Stevebryte Makafui": "/images/ministers/2026/stevebryte-makafui.jpg",
      "Charles Dada": "/images/ministers/charles-dada.jpg",
      "Siisi Baidoo": "/images/ministers/siisi-baidoo.jpg",
      "Sandra Boakye-Duah": "/images/ministers/sandra-boakye-duah.jpg",
      "Ama Glow": "/images/ministers/ama-glow.jpg",
      "Perez Musik": "/images/ministers/perez-musik.jpg",
      "Vivi Adjei": "/images/ministers/vivi-adjei.jpg",
      "Angela Hayford": "/images/ministers/angela-hayford.jpg",
      "Kweku Teye": "/images/ministers/2026/kweku-teye.jpg",
      "Brian Kuffour": "/images/ministers/2026/brian-kuffour.jpg",
    },
    flyer: "/images/editions/2024-flyer.jpg",
    summary:
      "Dunamis, the power of God, was our first all-night convocation: a night of praise in the spirit of Paul and Silas at midnight.",
    highlights: [],
    videos: [],
    youtube: [],
  },
  {
    year: 2023,
    number: 1,
    theme: "More than Worship",
    scripture: "Ephesians 5:18-21",
    date: "2023-06-23",
    time: "10 AM – 4 PM",
    venue: "Kinship Chapel International, Rowi Junction, Adenta",
    ministers: [
      "Siisi Baidoo",
      "Sandra Boakye-Duah",
      "Kwabena Awuku",
      "Jason Anim Nyamekyeh",
      "Ama Glow",
      "Brian Kuffour",
    ],
    alsoMinistering: ["Stevebryte Makafui"],
    // Reusing their TWC'26 portraits until photos from this edition are supplied.
    ministerPhotos: {
      "Jason Anim Nyamekyeh": "/images/ministers/jason-anim-nyamekyeh.jpg",
      "Siisi Baidoo": "/images/ministers/siisi-baidoo.jpg",
      "Sandra Boakye-Duah": "/images/ministers/sandra-boakye-duah.jpg",
      "Kwabena Awuku": "/images/ministers/kwabena-awuku.jpg",
      "Ama Glow": "/images/ministers/ama-glow.jpg",
      "Brian Kuffour": "/images/ministers/2026/brian-kuffour.jpg",
      "Stevebryte Makafui": "/images/ministers/2026/stevebryte-makafui.jpg",
    },
    flyer: "/images/editions/2023-flyer.jpg",
    summary: "Where it all began: the first Worship Convocation, More than Worship, at Kinship Chapel International.",
    highlights: [],
    videos: [],
    youtube: [],
  },
];

export const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
