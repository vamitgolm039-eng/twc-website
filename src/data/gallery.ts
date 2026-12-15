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
  vid("promo-5", "The Altar promo", 720, 1280),
  vid("promo-6", "The Altar promo"),
  { src: "/images/editions/2026-flyer.jpg", alt: "The Altar flyer: 6th November 2026 at Trinity Baptist, The Oasis", w: 1200, h: 2133, tag: "2026", type: "image" },
  { src: "/images/editions/2026-countdown-09.jpg", alt: "Countdown: 9 days to The Altar", w: 1200, h: 1477, tag: "2026", type: "image" },
  { src: "/images/editions/2026-countdown-08.jpg", alt: "Countdown: 8 days to The Altar", w: 1200, h: 1477, tag: "2026", type: "image" },

  // ───────────── 2025 · El Bethel ─────────────
  img("2024", "minister-on-stage-dunamis", "A minister leading worship on stage at Dunamis (TWC'24)", 1600, 1068),
  img("2024", "vivi-adjei-ministering", "Vivi Adjei ministering at Dunamis (TWC'24)", 1600, 1068),
  img("2025", "praise-with-handkerchiefs", "Worshippers singing with handkerchiefs raised", 481, 316),
  img("2025", "kneeling-woman-surrender", "A young woman kneeling in surrender", 267, 389),
  img("2025", "night-of-worship", "A night of worship under the lights", 325, 212),
  img("2025", "altar-call-black-and-white", "A minister leading the crowd, in black and white", 481, 316),
  img("2025", "quiet-worship", "A worshipper in quiet prayer", 260, 397),
  img("2025", "lost-in-worship", "A worshipper lost in worship before the stage", 374, 245),
  img("2025", "minister-kneeling-on-stage", "A minister kneeling on stage under purple lights", 350, 210),
  img("2025", "ministration-under-the-lights", "Ministration under the stage lights", 384, 185),
  img("2025", "hands-raised-in-worship", "Worshippers with hands raised", 311, 204),
  img("2025", "congregation-in-prayer", "The congregation in prayer", 370, 239),
  img("2025", "joyful-praise", "Joyful praise in the congregation", 348, 228),
  img("2025", "interceding", "A man interceding in prayer", 260, 170),
  img("2025", "arms-outstretched", "A worshipper with arms outstretched", 258, 122),
  img("2025", "laid-out-in-his-presence", "Ushers attending to a worshipper laid out in His presence", 257, 168),
  yt("2025", "Hc5eQOE1t0I", "Live ministration at El Bethel (TWC'25)"),
  yt("2025", "CgEu9qx5ICo", "Live ministration at El Bethel (TWC'25)"),
  yt("2025", "GUlgZX-PuSI", "Live at El Bethel"),
  yt("2025", "NMyzp0Mz_Hs", "Live at El Bethel"),
  yt("2025", "3mZGal3qG5E", "Live at El Bethel"),
  yt("2025", "xQ9fFDkXytU", "Live at El Bethel"),
  yt("2025", "jSZ2Ni4y_FQ", "Live at El Bethel"),
  yt("2025", "Zt5yworxpzs", "Live at El Bethel"),
  yt("2025", "JPZ1gRVk16o", "Live at El Bethel"),
  yt("2025", "rn4c_NVSCdU", "Live at El Bethel"),
  yt("2025", "HpE94Eobfu0", "Live at El Bethel"),
  yt("2025", "3RFMtbD4Cnc", "Live at El Bethel"),
  yt("2025", "1EpKYr0CHSA", "Live at El Bethel"),
  yt("2025", "yvC08l6Fz18", "Live at El Bethel"),
  yt("2025", "FymvB37n7HY", "Live at El Bethel"),
  yt("2025", "NhFtBknPLCg", "Live at El Bethel"),
  yt("2025", "U6LSOwOv3Cc", "Live at El Bethel"),
  yt("2025", "toq9srsGlQg", "Live at El Bethel"),
  yt("2025", "7fBcyRmMBHA", "Live at El Bethel"),
  yt("2025", "gbkaywaxA4o", "Live at El Bethel"),
  yt("2025", "HiyIat8-feU", "Live at El Bethel"),
  yt("2025", "rEcfwmUDS2s", "Live at El Bethel"),
  yt("2025", "7Id33hc40G4", "Live at El Bethel"),
  yt("2025", "Z0nqW6fZAoA", "Live at El Bethel"),
  yt("2025", "k91_T0YGz7E", "Live at El Bethel"),
  yt("2025", "D2B5GVSwdWk", "Live at El Bethel"),
  yt("2025", "7MIJNq_5fW8", "Live at El Bethel"),
  yt("2025", "DudOzJYc3Vc", "Live at El Bethel"),
  yt("2025", "AHy-N6D06Tc", "Live at El Bethel"),

  // ───────────── 2024 · Dunamis ─────────────
  yt("2024", "ULya3x0q_9Q", "Full ministration out now: Dunamis (TWC'24)"),
  yt("2024", "WZCFwpTJnBU", "Live at Dunamis (TWC'24)"),

  // ───────────── 2023–2025 · The journey (year not marked) ─────────────
  img("journey", "stage-lights-wide", "The stage lit in blue", 592, 382),
  img("journey", "hands-together-in-prayer", "A woman with hands together in prayer", 207, 298),
  img("journey", "crowd-before-the-stage", "The crowd gathered before the stage", 330, 202),
  img("journey", "minister-leading-the-crowd", "A minister leading the crowd from the stage", 282, 174),
  img("journey", "minister-singing", "A minister singing in the haze", 370, 190),
  img("journey", "hand-raised-in-worship", "A worshipper with hand raised, in black and white", 580, 398),
  img("journey", "worship-convocation-tee", "A worshipper in a Worship Convocation T-shirt", 554, 398),
  img("journey", "worshipper-crying-out", "A worshipper crying out to God", 210, 172),
  img("journey", "dancing-in-the-aisles", "Dancing in the aisles", 250, 187),
  img("journey", "crowd-rejoicing", "The crowd rejoicing", 209, 134),
  img("journey", "worshippers-praying", "Young women praying together", 250, 139),
  img("journey", "kneeling-in-prayer", "Two worshippers kneeling in prayer", 226, 146),
  img("journey", "young-worshippers", "Young worshippers with hands lifted", 144, 120),
  yt("journey", "6XcC9r0Uyag", "Live ministration"),
  yt("journey", "YOybXsX2F4c", "Live ministration"),

  // ───────────── Outreach · The Potter's Village, December 2025 ─────────────
  img("outreach", "potters-village-group", "TWC team with the children of The Potter's Village", 390, 257),
  img("outreach", "children-with-gifts", "Children receiving gifts", 386, 257),
  img("outreach", "sharing-gifts", "Sharing gifts with the children", 389, 264),
  img("outreach", "presenting-donations", "Presenting donations at The Potter's Village", 387, 258),
  img("outreach", "donated-items", "Items donated to The Potter's Village", 366, 249),
  img("outreach", "with-the-children", "Spending time with the children", 366, 263),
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
