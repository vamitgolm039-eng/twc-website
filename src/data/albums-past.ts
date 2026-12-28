// The albums of 2025, 2024 and 2023.
//
// Photos: TWC's own Drive folders (TWC 2025, TWC 2024, TWC 2023); the file name is the photo's number in that folder.
// Clips: TWC's YouTube channel, played from YouTube.
// How ministers were named: from the name on the stage screen (2024), from the name on their shirts (The Lifted Music),
// or from TWC's own clips that name the minister in the same outfit (2025). Nobody was named by guessing: where TWC
// has not published a name, the photo sits in a chapter without one. To name someone, move their photos into a new chapter.
import type { Album, AlbumChapter, AlbumTile } from "@/data/albums";

type Opts = { big?: boolean; tall?: boolean; full?: boolean; x?: number };

/** Every photo here is landscape. "tall" and "big" show an upright cut of it; `x` is where the person stands (0 left, 1 right). */
const from = (year: number) => (n: number, alt: string, o: Opts = {}): AlbumTile => ({
  src: `/images/albums/${year}/${n}.jpg`,
  alt,
  w: 1800,
  h: 1202,
  tag: String(year),
  type: "image",
  size: o.full ? "full" : o.big ? "big" : o.tall ? undefined : "wide",
  focus: o.x === undefined ? undefined : `${Math.round(Math.min(1, Math.max(0, (o.x - 0.247) / 0.506)) * 100)}% 50%`,
});

const clip = (year: number, id: string, alt: string): AlbumTile => ({
  src: `/images/albums/clips/${id}.jpg`,
  alt,
  w: 720,
  h: 1280,
  tag: String(year),
  type: "youtube",
  youtubeId: id,
});

const tall = (x: number): Opts => ({ tall: true, x });
const big = (x: number): Opts => ({ big: true, x });
const full: Opts = { full: true };

/* ───────────── 2025 · El Bethel ───────────── */
const b = from(2025);
const c25 = (id: string, alt: string) => clip(2025, id, alt);

const elBethel: AlbumChapter[] = [
  {
    id: "lights-up",
    name: "Lights up",
    line: "Arise, go up to Bethel.",
    tiles: [
      b(1, "The stage of El Bethel lit in gold before the first song", full),
      b(166, "The first singers step out beneath the words El Bethel"),
      b(164, "Blue light over the stage and the raised hands of the crowd"),
    ],
  },
  {
    id: "the-lifted-music",
    name: "The Lifted Music",
    tiles: [
      b(180, "The Lifted Music leading with a hand on the heart", big(0.48)),
      b(169, "The Lifted Music in a line across the stage"),
      b(24, "Three voices from The Lifted Music"),
    ],
  },
  {
    id: "aj-arjarquah",
    name: "AJ Arjarquah",
    tiles: [
      b(202, "AJ Arjarquah in violet light, one hand lifted", tall(0.55)),
      b(213, "AJ Arjarquah singing, in black and white", tall(0.47)),
      b(2, "AJ Arjarquah reaching out over the crowd", big(0.52)),
      b(159, "AJ Arjarquah in a quiet moment on stage"),
      b(13, "AJ Arjarquah in front of the TWC emblem"),
      b(124, "AJ Arjarquah singing beneath green and violet light"),
    ],
  },
  {
    id: "isaiah-fosu-kwakye",
    name: "Ps. Isaiah Fosu-Kwakye Jnr",
    tiles: [
      b(62, "Ps. Isaiah Fosu-Kwakye Jnr where the beams of light cross", full),
      b(41, "Ps. Isaiah Fosu-Kwakye Jnr singing with a hand open", tall(0.52)),
      b(42, "Ps. Isaiah Fosu-Kwakye Jnr in amber light", tall(0.45)),
      b(63, "Ps. Isaiah Fosu-Kwakye Jnr and the singers, in black and white"),
      c25("CgEu9qx5ICo", "Ps. Isaiah Fosu-Kwakye Jnr live at El Bethel"),
      c25("3RFMtbD4Cnc", "Ps. Isaiah Fosu-Kwakye Jnr ministers across the stage"),
      b(43, "Ps. Isaiah Fosu-Kwakye Jnr with eyes closed"),
    ],
  },
  {
    id: "elvis-bentil",
    name: "Elvis Bentil",
    tiles: [
      b(82, "Elvis Bentil smiling into a sea of raised hands", big(0.5)),
      b(83, "Elvis Bentil singing with a hand up", tall(0.42)),
      b(95, "Elvis Bentil reaching out to the front row", tall(0.5)),
      b(88, "Elvis Bentil pointing over the crowd, in black and white"),
      b(85, "Elvis Bentil leaning out to the people"),
      c25("U6LSOwOv3Cc", "Handkerchiefs in the air with Elvis Bentil"),
      c25("D2B5GVSwdWk", "Elvis Bentil gives it everything"),
    ],
  },
  {
    id: "stevebryte-makafui",
    name: "Stevebryte Makafui",
    verse: { text: "Let us arise, and go up to Bethel.", from: "Genesis 35:3" },
    tiles: [
      c25("yvC08l6Fz18", "Stevebryte Makafui live at El Bethel"),
      c25("Z0nqW6fZAoA", "Stevebryte Makafui sings with the choir"),
    ],
  },
  {
    id: "voices",
    name: "Voices of the night",
    tiles: [
      b(175, "Singing in white against a wall of orange light", big(0.47)),
      b(172, "Two voices sharing one song, in black and white"),
      b(168, "One hand open in blue light"),
      b(186, "Singing with everything, one arm in the air", tall(0.4)),
      b(188, "Arms wide in front of the fire", tall(0.47)),
      b(219, "Yellow beams across the stage"),
      b(31, "A long note in deep blue light", tall(0.48)),
      b(33, "Hand on heart, eyes closed", tall(0.57)),
      b(182, "Both arms lifted beside the drums"),
    ],
  },
  {
    id: "praise",
    name: "Then came the praise",
    tiles: [
      b(90, "A worshipper with both arms spread wide in yellow light", full),
      b(74, "Smiling through the song"),
      b(142, "Dancing at the front of the church"),
      b(71, "Crossing the stage between beams of light", tall(0.45)),
      b(67, "Looking up in rose-coloured light", tall(0.52)),
      b(119, "One finger to heaven beneath an arch of lights"),
    ],
  },
  {
    id: "surrender",
    name: "Surrender",
    line: "On our knees, with open hands.",
    tiles: [
      b(118, "Singing from the knees", big(0.5)),
      b(100, "Face lifted, hand open"),
      b(127, "Kneeling at the edge of the stage"),
      b(120, "Alone in the light, in black and white"),
      b(115, "A worshipper at the back with arms open"),
    ],
  },
  {
    id: "the-band",
    name: "The band",
    tiles: [
      b(75, "On the drums in red light"),
      b(200, "Keys and bass in blue and violet"),
      b(201, "Bass and lead guitar side by side"),
      b(210, "On the keys"),
    ],
  },
  {
    id: "the-people",
    name: "The people",
    line: "Were you there?",
    tiles: [
      b(222, "The whole church on its feet, in black and white", full),
      b(57, "Hands up across the rows"),
      b(148, "Singing with one hand high", tall(0.5)),
      b(196, "Both hands lifted", tall(0.55)),
      b(161, "Row after row, all the way to the balcony"),
      b(143, "A circle of praise at the front"),
      b(65, "Hands together in prayer"),
      b(203, "Singing along", tall(0.5)),
      b(110, "Lost in worship", tall(0.45)),
      b(218, "Joy, in black and white"),
      b(151, "Three friends, one song"),
      b(145, "Singing side by side"),
      b(209, "Laughter between the songs"),
    ],
  },
  {
    id: "clips",
    name: "Hear the night",
    line: "Short clips from El Bethel. Tap to play.",
    tiles: [
      c25("7MIJNq_5fW8", "The crowd beneath the TWC emblem"),
      c25("HpE94Eobfu0", "A song in blue and violet light"),
      c25("toq9srsGlQg", "A song for the house"),
      c25("Hc5eQOE1t0I", "Dancing before the Lord"),
      c25("xQ9fFDkXytU", "Every note, every breath"),
      c25("7fBcyRmMBHA", "Worship beneath the lights"),
      c25("DudOzJYc3Vc", "Praise breaks out at the front"),
      c25("JPZ1gRVk16o", "Live from the stage"),
    ],
  },
];

/* ───────────── 2024 · Dunamis ───────────── */
const d = from(2024);
const c24 = (id: string, alt: string) => clip(2024, id, alt);

const dunamis: AlbumChapter[] = [
  {
    id: "first-songs",
    name: "The first songs",
    line: "Our first night that lasted until morning.",
    tiles: [
      d(8, "Three friends arriving for Dunamis"),
      d(6, "One of the team, ready before the doors open"),
      d(19, "Leading the opening songs", big(0.45)),
      d(31, "One hand to heaven in front of the flames", tall(0.47)),
      d(12, "A song beneath the stained-glass window", tall(0.47)),
      d(20, "Hand out over the crowd in blue light"),
      d(23, "The opening choir in full voice"),
      d(58, "Singing in golden light", tall(0.53)),
      d(60, "The same song, in black and white", tall(0.55)),
      d(57, "The full stage beneath gold light"),
      d(59, "An open hand towards the people"),
    ],
  },
  {
    id: "stevebryte-makafui",
    name: "Stevebryte Makafui",
    tiles: [
      d(92, "The singers in cream beneath The Worship Convocation emblem", full),
      d(86, "Stevebryte Makafui ministering at Dunamis", big(0.55)),
      d(94, "Stevebryte Makafui singing beneath Acts 16:25"),
      d(95, "Stevebryte Makafui seen from the balcony", tall(0.49)),
      d(107, "Stevebryte Makafui in blue light", tall(0.45)),
    ],
  },
  {
    id: "sandra-boakye-duah",
    name: "Sandra Boakye-Duah",
    tiles: [
      d(151, "Sandra Boakye-Duah and the singers on the full stage", full),
      d(154, "Sandra Boakye-Duah with a hand raised beneath her name", tall(0.55)),
      d(164, "Sandra Boakye-Duah stretching out her arm", tall(0.5)),
      d(157, "Sandra Boakye-Duah singing in violet and orange light"),
      d(163, "Sandra Boakye-Duah, in black and white"),
      d(182, "Sandra Boakye-Duah in front of a curtain of light", tall(0.57)),
      d(184, "Sandra Boakye-Duah in rose-coloured light", tall(0.55)),
    ],
  },
  {
    id: "ama-glow",
    name: "Ama Glow",
    tiles: [
      d(203, "Ama Glow with both arms lifted", tall(0.5)),
      d(201, "Ama Glow, hands on her heart", tall(0.6)),
      d(199, "Ama Glow beneath her name on the big screen"),
      d(204, "Ama Glow singing in blue light"),
      d(200, "Ama Glow and the singers on the full stage"),
    ],
  },
  {
    id: "siisi-baidoo",
    name: "Siisi Baidoo",
    tiles: [
      d(250, "Siisi Baidoo seen from the front row", full),
      d(214, "Siisi Baidoo singing", tall(0.48)),
      d(215, "Siisi Baidoo with one hand lifted", tall(0.47)),
      d(212, "Siisi Baidoo in black and white"),
      c24("ULya3x0q_9Q", "Siisi Baidoo live at Dunamis"),
      c24("WZCFwpTJnBU", "Siisi Baidoo in worship"),
      d(220, "The singers in front of the flames"),
    ],
  },
  {
    id: "vivi-adjei",
    name: "Vivi Adjei",
    tiles: [
      d(278, "Vivi Adjei ministering at Dunamis", big(0.5)),
      d(280, "Vivi Adjei singing with all she has"),
      d(279, "Vivi Adjei in a still moment"),
    ],
  },
  {
    id: "kweku-teye",
    name: "Kweku Teye",
    tiles: [
      d(309, "Kweku Teye singing", tall(0.52)),
      d(306, "Kweku Teye in blue light", tall(0.52)),
      d(307, "Kweku Teye reaching out over the crowd", big(0.42)),
      d(305, "Kweku Teye pointing to heaven"),
    ],
  },
  {
    id: "brian-kuffour",
    name: "Brian Kuffour",
    tiles: [
      d(320, "Brian Kuffour with one hand raised", big(0.47)),
      d(329, "Brian Kuffour beneath his name on the screen"),
      d(321, "Brian Kuffour calling the people to sing"),
      d(326, "Brian Kuffour in black and white"),
      d(324, "Brian Kuffour seen from the crowd"),
    ],
  },
  {
    id: "voices",
    name: "More voices of the night",
    tiles: [
      d(139, "One arm up, in black and white", big(0.6)),
      d(138, "Singing shoulder to shoulder"),
      d(126, "A hand raised high", tall(0.5)),
      d(140, "Singing beneath an orange beam", tall(0.52)),
      d(301, "Face to face with the crowd"),
      d(285, "Calling out across the stage", big(0.52)),
      d(262, "Reaching for heaven in teal light"),
      d(264, "Pointing up in the middle of a song", tall(0.45)),
      d(145, "Close to the people at the edge of the stage", tall(0.47)),
      d(282, "All in white in front of the big screen"),
      d(267, "The stage from the back of the hall"),
      d(147, "A fist in the air"),
    ],
  },
  {
    id: "the-band",
    name: "The band",
    tiles: [
      d(177, "The keys player looks up to the singers", full),
      d(115, "On the lead guitar"),
      d(134, "Bass and congas in red light"),
      d(265, "Keys and bass in the dark"),
      d(272, "On the congas"),
    ],
  },
  {
    id: "the-people",
    name: "The people",
    line: "Praying and singing until morning.",
    verse: { text: "At midnight Paul and Silas prayed, and sang praises unto God.", from: "Acts 16:25" },
    tiles: [
      d(299, "The whole house singing, in black and white", full),
      d(255, "Arms wide open in the front rows"),
      d(102, "Hands lifted, in black and white"),
      d(122, "Pure joy", tall(0.48)),
      d(76, "Both arms in the air", tall(0.5)),
      d(79, "Singing together"),
      d(99, "Dancing in the rows"),
      d(222, "Singing from the heart"),
      d(243, "Hands up and eyes closed", tall(0.5)),
      d(234, "Singing with one hand on the chest", tall(0.45)),
      d(293, "Praise at the front of the church"),
      d(257, "Hallelujah, in black and white"),
      d(114, "Pointing to heaven", tall(0.5)),
      d(110, "Dancing in the aisle", tall(0.52)),
      d(50, "Smiles all along the row"),
      d(245, "Everybody at the front, dancing"),
      d(251, "Bowed low at the foot of the stage"),
    ],
  },
];

/* ───────────── 2023 · More than Worship ───────────── */
const a = from(2023);

const moreThanWorship: AlbumChapter[] = [
  {
    id: "where-it-began",
    name: "Where it began",
    line: "One hall in Adenta, one Friday in June.",
    tiles: [
      a(1, "The first song of the first Worship Convocation, seen from the back of the hall", full),
      a(87, "Singing at the start of the day", tall(0.62)),
      a(110, "One hand lifted beneath the stage lights", tall(0.55)),
      a(2, "The first voices to join in"),
    ],
  },
  {
    id: "the-ministers",
    name: "The ministers",
    tiles: [
      a(147, "One arm raised in front of the band", big(0.5)),
      a(58, "Arms open, singing to the house"),
      a(161, "Reaching out across the stage"),
      a(139, "A quiet moment in violet light", tall(0.68)),
      a(164, "Pointing to heaven", tall(0.53)),
      a(56, "Leading the choir in song"),
      a(29, "Singing in blue and white", tall(0.45)),
      a(78, "A long note with the choir behind", tall(0.7)),
      a(16, "Head bowed, still singing"),
      a(138, "Two ministers, one song"),
      a(55, "The stage in black and white"),
    ],
  },
  {
    id: "the-choir",
    name: "The choir",
    tiles: [
      a(168, "Three voices and one raised hand", full),
      a(3, "The choir in white and denim"),
      a(134, "Come on, sing"),
      a(81, "Voices together beneath the lights"),
      a(73, "Everybody praying, in black and white"),
    ],
  },
  {
    id: "the-band",
    name: "The band",
    tiles: [
      a(165, "The band in full swing", full),
      a(98, "Congas, djembe and keys"),
      a(9, "On the keys", tall(0.53)),
      a(100, "On the bass guitar", tall(0.47)),
      a(96, "On the red keyboard"),
      a(99, "On the drums"),
    ],
  },
  {
    id: "surrender",
    name: "More than worship",
    verse: { text: "Be filled with the Spirit, singing and making melody in your heart to the Lord.", from: "Ephesians 5:18-19" },
    tiles: [
      a(176, "Kneeling in the middle of the song", big(0.5)),
      a(177, "Bowed down on the stage"),
      a(30, "Singing from the knees"),
      a(76, "Head bowed in violet light"),
    ],
  },
  {
    id: "the-people",
    name: "The people",
    line: "They were there first.",
    tiles: [
      a(14, "The full hall on its feet", full),
      a(158, "Laughing and singing in the front row"),
      a(91, "Clapping along"),
      a(68, "Hands together in prayer", tall(0.5)),
      a(130, "Singing with everything", tall(0.5)),
      a(7, "Hands in the air"),
      a(24, "Dancing between the chairs"),
      a(60, "One finger to heaven", tall(0.5)),
      a(122, "One hand up, one hand on the heart", tall(0.42)),
      a(129, "Eyes on heaven"),
      a(54, "Reaching out together"),
      a(90, "All along the row"),
      a(171, "Smiling through the praise"),
      a(4, "A quiet prayer", tall(0.55)),
      a(19, "Palms open", tall(0.45)),
      a(102, "Thank You, Lord"),
    ],
  },
];

const pick = (chapters: AlbumChapter[], year: number, n: number, shape: "wide" | "tall") => {
  const t = chapters.flatMap((c) => c.tiles).find((x) => x.src === `/images/albums/${year}/${n}.jpg`)!;
  return { ...t, size: shape === "wide" ? ("wide" as const) : undefined };
};

export const pastAlbums: Album[] = [
  {
    year: 2025,
    accent: "#a78bfa",
    cover: { src: "/images/albums/2025/119.jpg", alt: "One finger to heaven beneath an arch of lights at El Bethel", focus: "50% 25%" },
    preview: [pick(elBethel, 2025, 62, "wide"), pick(elBethel, 2025, 82, "tall"), pick(elBethel, 2025, 202, "tall"), pick(elBethel, 2025, 175, "tall"), pick(elBethel, 2025, 118, "tall"), pick(elBethel, 2025, 90, "wide")],
    chapters: elBethel,
  },
  {
    year: 2024,
    accent: "#fb923c",
    cover: { src: "/images/albums/2024/250.jpg", alt: "Siisi Baidoo at Dunamis, seen from the front row", focus: "85% 40%" },
    preview: [pick(dunamis, 2024, 151, "wide"), pick(dunamis, 2024, 154, "tall"), pick(dunamis, 2024, 203, "tall"), pick(dunamis, 2024, 86, "tall"), pick(dunamis, 2024, 243, "tall"), pick(dunamis, 2024, 255, "wide")],
    sets: [
      { youtubeId: "Y0ot2tvi9Ts", title: "Siisi Baidoo", length: "41 minutes" },
      { youtubeId: "Jq1hw9ku6W4", title: "Sandra Boakye-Duah", length: "39 minutes" },
      { youtubeId: "nTm9Cs7LqPo", title: "Kweku Teye", length: "36 minutes" },
    ],
    chapters: dunamis,
  },
  {
    year: 2023,
    accent: "#f472b6",
    cover: { src: "/images/albums/2023/14.jpg", alt: "The full hall at the first Worship Convocation", focus: "50% 40%" },
    preview: [pick(moreThanWorship, 2023, 158, "wide"), pick(moreThanWorship, 2023, 147, "tall"), pick(moreThanWorship, 2023, 29, "tall"), pick(moreThanWorship, 2023, 176, "tall"), pick(moreThanWorship, 2023, 68, "tall"), pick(moreThanWorship, 2023, 165, "wide")],
    chapters: moreThanWorship,
  },
];
