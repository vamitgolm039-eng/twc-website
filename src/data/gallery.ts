// Gallery: photos extracted one by one from the TWC 2026 proposal, the 2026 promo videos,
// and clips from the TWC YouTube channel (@theworshipconvocation).
//
// How each item's year was decided:
// - Photos with the "TWC2025 · El Bethel" watermark → 2025.
// - Photos without a year mark come from the proposal page "The journey so far 2023, 2024 & 2025"
//   → grouped as "journey" (2023–2025) because the exact year can't be confirmed.
// - YouTube clips hashtagged #twc24 / #dunamis → 2024; #twc25 → 2025. The other live clips were
//   uploaded Feb–May 2026, straight after El Bethel (Nov 2025), from the same stage → 2025.
// - TWC'26 promos and The Altar livestream → 2026.
// Starter content: copied into Supabase the first time Admin > Gallery is opened; after that the admin is the source of truth.

/** An edition year ("2026"), "journey" (2023–2025, exact year unknown) or "outreach". */
export type GalleryTag = string;

export type GalleryItem = {
  src: string; // image or video file, or the poster for YouTube items
  alt: string;
  w: number;
  h: number;
  tag: GalleryTag;
  type: "image" | "video" | "youtube";
  poster?: string;
  youtubeId?: string;
  id?: string;
  featured?: boolean;
};

const img = (tag: GalleryTag, file: string, alt: string, w: number, h: number): GalleryItem => ({
  src: `/images/gallery/${tag}/${file}.jpg`,
  alt,
  w,
  h,
  tag,
  type: "image",
});

const vid = (file: string, alt: string, w = 360, h = 640): GalleryItem => ({
  src: `/videos/2026/${file}.mp4`,
  poster: `/videos/2026/${file}.jpg`,
  alt,
  w,
  h,
  tag: "2026",
  type: "video",
});

const yt = (tag: GalleryTag, youtubeId: string, alt: string): GalleryItem => ({
  src: `/images/youtube/${youtubeId}.jpg`,
  alt,
  w: 540,
  h: 960,
  tag,
  type: "youtube",
  youtubeId,
});

export const altarLivestream = {
  youtubeId: "aRdu6I8Tb5I",
  title: "The Worship Convocation Live Stream – The Altar: where worship becomes a surrender",
  poster: "/images/youtube/aRdu6I8Tb5I.jpg",
};

export const gallery: GalleryItem[] = [
  // ───────────── 2026 · The Altar ─────────────
  { ...altarLivestream, src: altarLivestream.poster, alt: "Full livestream of The Altar (TWC'26)", w: 1280, h: 720, tag: "2026", type: "youtube" },
  yt("2026", "ak_oOiBhdE8", "When the Holy Spirit takes over"),
  vid("gen-z-take-over-the-altar", "POV: Gen Z's take over The Altar"),
  yt("2026", "OogNiW5Enmc", "There's a decree in this one: Ps. Isaiah, a preview of TWC'26"),
  yt("2026", "9lOmbSuL2Eo", "No warm-up, no apology: Brian Kuffour comes straight for the altar"),
  yt("2026", "6vDXjUTptAA", "You can almost feel the heat through the screen: Elvis Bentil"),
  yt("2026", "6ttMnIBfbn4", "What are you bringing to the altar this year? AJ Arjarquah"),
  yt("2026", "J-lCKJ35024", "Guest minister Chris Appau at TWC'26"),
  yt("2026", "rsTU1vz7WS0", "Min. Stevebryte Makafui will be live at TWC'26"),
  vid("invitation-stevebryte-makafui", "Stevebryte Makafui invites you to The Altar"),
  vid("invitation-2", "Jacquelyn Oforiwaa-Amanfo invites you to The Altar"),
  vid("invitation-1", "A personal invitation to The Altar"),
  yt("2026", "Ml-9NImXVDs", "This isn't just another programme: an invitation to draw closer to God"),
  yt("2026", "BQg2qjfuBv0", "Come and experience a night of worship, praise and surrender"),
  yt("2026", "3DlOVhGoVcI", "Make a date with us this November 6th for TWC'26"),
  yt("2026", "-aFhQC4KjN8", "We gather at Trinity Baptist, opposite UPSA"),
  yt("2026", "gWVl1rbKp3Y", "Naa is inviting you to TWC'26"),
  yt("2026", "7h0xrikaDPc", "Spread the word: change that wallpaper, nobody should be left behind"),
  yt("2026", "KYq7AmfwkGE", "What are you bringing to The Altar?"),
  vid("promo-5", "Stevebryte Makafui: “I'll be there, be there too”", 720, 1280),
  vid("promo-6", "Team Eternity Ghana, guest ministers at The Altar"),
  { src: "/images/editions/2026-flyer.jpg", alt: "The Altar flyer: 6th November 2026 at Trinity Baptist, The Oasis", w: 1200, h: 2133, tag: "2026", type: "image" },
  { src: "/images/editions/2026-countdown-09.jpg", alt: "Countdown: 9 days to The Altar", w: 1200, h: 1477, tag: "2026", type: "image" },
  { src: "/images/editions/2026-countdown-08.jpg", alt: "Countdown: 8 days to The Altar", w: 1200, h: 1477, tag: "2026", type: "image" },

  // ───────────── 2025 · El Bethel ─────────────
  img("2024", "minister-on-stage-dunamis", "A minister leading worship on stage at Dunamis (TWC'24)", 1600, 1068),
  img("2024", "vivi-adjei-ministering", "Vivi Adjei ministering at Dunamis (TWC'24)", 1600, 1068),
  img("2025", "twc25-88", "A minister leading the crowd, in black and white", 1600, 1068),
  img("2025", "twc25-142", "Worshippers celebrating with hands and handkerchiefs raised", 1600, 1068),
  yt("2025", "Hc5eQOE1t0I", "Dancing before the Lord"),
  yt("2025", "CgEu9qx5ICo", "Ps. Isaiah Fosu-Kwakye Jnr live at El Bethel"),
  yt("2025", "GUlgZX-PuSI", "A hand on the heart as she sings"),
  yt("2025", "NMyzp0Mz_Hs", "On our feet, from the stage to the last row"),
  yt("2025", "3mZGal3qG5E", "Ps. Isaiah Fosu-Kwakye Jnr, eyes to heaven"),
  yt("2025", "xQ9fFDkXytU", "Every note, every breath"),
  yt("2025", "jSZ2Ni4y_FQ", "Smiles on stage between the songs"),
  yt("2025", "Zt5yworxpzs", "A joyful song, heard to the back of the hall"),
  yt("2025", "JPZ1gRVk16o", "Live from the stage"),
  yt("2025", "rn4c_NVSCdU", "Eyes closed, smiling in worship"),
  yt("2025", "HpE94Eobfu0", "A song in blue and violet light"),
  yt("2025", "3RFMtbD4Cnc", "Ps. Isaiah Fosu-Kwakye Jnr ministers across the stage"),
  yt("2025", "1EpKYr0CHSA", "One arm to heaven above the crowd"),
  yt("2025", "yvC08l6Fz18", "Stevebryte Makafui live at El Bethel"),
  yt("2025", "FymvB37n7HY", "Eyes closed, lost in the song"),
  yt("2025", "NhFtBknPLCg", "Handkerchiefs in the air"),
  yt("2025", "U6LSOwOv3Cc", "Handkerchiefs in the air with Elvis Bentil"),
  yt("2025", "toq9srsGlQg", "A song for the house"),
  yt("2025", "7fBcyRmMBHA", "Worship beneath the lights"),
  yt("2025", "gbkaywaxA4o", "She sings, and the front row lifts its hands"),
  yt("2025", "HiyIat8-feU", "Singing from the edge of the stage"),
  yt("2025", "rEcfwmUDS2s", "The singers behind her join in"),
  yt("2025", "7Id33hc40G4", "One voice beneath teal and gold lights"),
  yt("2025", "Z0nqW6fZAoA", "Stevebryte Makafui sings with the choir"),
  yt("2025", "k91_T0YGz7E", "Side by side beneath the white beams"),
  yt("2025", "D2B5GVSwdWk", "Elvis Bentil gives it everything"),
  yt("2025", "7MIJNq_5fW8", "The crowd beneath the TWC emblem"),
  yt("2025", "DudOzJYc3Vc", "Praise breaks out at the front"),
  yt("2025", "AHy-N6D06Tc", "Joy on the stage and joy in the crowd"),

  // ───────────── 2024 · Dunamis ─────────────
  yt("2024", "ULya3x0q_9Q", "Full ministration out now: Dunamis (TWC'24)"),
  yt("2024", "WZCFwpTJnBU", "Live at Dunamis (TWC'24)"),

  // ───────────── 2023–2025 · The journey (year not marked) ─────────────
  img("journey", "stage-lights-wide", "The stage lit in blue", 592, 382),
  img("journey", "hand-raised-in-worship", "A worshipper with hand raised, in black and white", 580, 398),
  img("journey", "worship-convocation-tee", "A worshipper in a Worship Convocation T-shirt", 554, 398),
  yt("journey", "6XcC9r0Uyag", "Live ministration"),
  yt("journey", "YOybXsX2F4c", "Live ministration"),

  // ───────────── Outreach · The Potter's Village, December 2025 ─────────────
  img("outreach", "potters-village-25", "The TWC team at The Potter's Village", 1600, 1066),
  img("outreach", "potters-village-23", "Presenting donations at The Potter's Village", 1600, 1066),
  img("outreach", "potters-village-2", "Items donated to The Potter's Village", 1600, 1066),
  img("outreach", "potters-village-certificate", "Certificate of honour from The Potter's Village (Home) – Ghana, 26.12.2025", 1154, 836),
];

/** Filter buttons: every tag that has items, newest year first, then "journey" and "outreach". */
export function galleryTagsFor(items: GalleryItem[], editions: { year: number; theme: string }[]): { id: string; label: string }[] {
  const present = [...new Set(items.map((i) => i.tag))];
  const years = present.filter((t) => /^\d{4}$/.test(t)).sort((a, b) => Number(b) - Number(a));
  const label = (t: string) => {
    if (t === "journey") return "2023–2025 · The journey";
    if (t === "outreach") return "Outreach";
    if (t === "workshop") return "Heart Serve workshop";
    const e = editions.find((x) => String(x.year) === t);
    return e ? `${t} · ${e.theme}` : t;
  };
  return [{ id: "all", label: "All" }, ...[...years, ...["journey", "outreach", "workshop"].filter((t) => present.includes(t))].map((t) => ({ id: t, label: label(t) }))];
}
