// Gallery items extracted one by one from the TWC 2026 proposal and the 2026 flyers/videos.
// Most event photos carry the "TWC2025 El Bethel" watermark, so they are tagged 2025.
// TODO: re-tag any photo that is from a different year. In Phase 3 this moves to Supabase Storage.

export type GalleryItem = {
  src: string;
  alt: string;
  w: number;
  h: number;
  tag: "2026" | "2025" | "earlier" | "outreach";
  type: "image" | "video";
  poster?: string;
};

const img = (tag: GalleryItem["tag"], file: string, alt: string, w: number, h: number): GalleryItem => ({
  src: `/images/gallery/${tag}/${file}.jpg`,
  alt,
  w,
  h,
  tag,
  type: "image",
});

export const gallery: GalleryItem[] = [
  // 2026 – The Altar (promotional videos + flyers)
  { src: "/videos/2026/gen-z-take-over-the-altar.mp4", poster: "/videos/2026/gen-z-take-over-the-altar.jpg", alt: "POV: Gen Z's take over The Altar", w: 360, h: 640, tag: "2026", type: "video" },
  { src: "/videos/2026/invitation-stevebryte-makafui.mp4", poster: "/videos/2026/invitation-stevebryte-makafui.jpg", alt: "Stevebryte Makafui invites you to The Altar", w: 360, h: 640, tag: "2026", type: "video" },
  { src: "/videos/2026/invitation-1.mp4", poster: "/videos/2026/invitation-1.jpg", alt: "A personal invitation to The Altar", w: 360, h: 640, tag: "2026", type: "video" },
  { src: "/videos/2026/invitation-2.mp4", poster: "/videos/2026/invitation-2.jpg", alt: "Jacquelyn Oforiwaa-Amanfo invites you to The Altar", w: 360, h: 640, tag: "2026", type: "video" },
  { src: "/videos/2026/promo-5.mp4", poster: "/videos/2026/promo-5.jpg", alt: "The Altar promo", w: 720, h: 1280, tag: "2026", type: "video" },
  { src: "/videos/2026/promo-6.mp4", poster: "/videos/2026/promo-6.jpg", alt: "The Altar promo", w: 360, h: 640, tag: "2026", type: "video" },
  { src: "/images/editions/2026-flyer.jpg", alt: "The Altar flyer: 6th November 2026 at Trinity Baptist, The Oasis", w: 1200, h: 2133, tag: "2026", type: "image" },
  { src: "/images/editions/2026-countdown-08.jpg", alt: "Countdown: 8 days to The Altar", w: 1200, h: 1477, tag: "2026", type: "image" },
  { src: "/images/editions/2026-countdown-09.jpg", alt: "Countdown: 9 days to The Altar", w: 1200, h: 1477, tag: "2026", type: "image" },

  // 2025 – El Bethel
  img("2025", "stage-lights-wide", "The stage lit in blue during El Bethel", 592, 382),
  img("2025", "praise-with-handkerchiefs", "Worshippers singing with handkerchiefs raised", 481, 316),
  img("2025", "altar-call-black-and-white", "A minister leading the crowd, in black and white", 481, 316),
  img("2025", "kneeling-woman-surrender", "A young woman kneeling in surrender", 267, 389),
  img("2025", "hands-together-in-prayer", "A woman with hands together in prayer", 207, 298),
  img("2025", "quiet-worship", "A worshipper in quiet prayer", 260, 397),
  img("2025", "lost-in-worship", "A worshipper lost in worship before the stage", 374, 245),
  img("2025", "minister-kneeling-on-stage", "A minister kneeling on stage under purple lights", 350, 210),
  img("2025", "ministration-under-the-lights", "Ministration under the stage lights", 384, 185),
  img("2025", "hands-raised-in-worship", "Worshippers with hands raised", 311, 204),
  img("2025", "crowd-before-the-stage", "The crowd gathered before the stage", 330, 202),
  img("2025", "congregation-in-prayer", "The congregation in prayer", 370, 239),
  img("2025", "joyful-praise", "Joyful praise in the congregation", 348, 228),
  img("2025", "minister-singing", "A minister singing in the haze", 370, 190),
  img("2025", "minister-leading-the-crowd", "A minister leading the crowd from the stage", 282, 174),
  img("2025", "night-of-worship", "A night of worship under the lights", 325, 212),
  img("2025", "worshipper-crying-out", "A worshipper crying out to God", 210, 172),
  img("2025", "interceding", "A man interceding in prayer", 260, 170),
  img("2025", "dancing-in-the-aisles", "Dancing in the aisles", 250, 187),
  img("2025", "crowd-rejoicing", "The crowd rejoicing", 209, 134),
  img("2025", "arms-outstretched", "A worshipper with arms outstretched", 258, 122),
  img("2025", "worshippers-praying", "Young women praying together", 250, 139),
  img("2025", "kneeling-in-prayer", "Two worshippers kneeling in prayer", 226, 146),
  img("2025", "laid-out-in-his-presence", "Ushers attending to a worshipper laid out in His presence", 257, 168),
  img("2025", "young-worshippers", "Young worshippers with hands lifted", 144, 120),

  // Earlier editions
  img("earlier", "hand-raised-in-worship", "A worshipper with hand raised, in black and white", 580, 398),
  img("earlier", "worship-convocation-tee", "A worshipper in a Worship Convocation T-shirt", 554, 398),

  // Outreach – The Potter's Village, December 2025
  img("outreach", "potters-village-group", "TWC team with the children of The Potter's Village", 390, 257),
  img("outreach", "children-with-gifts", "Children receiving gifts", 386, 257),
  img("outreach", "sharing-gifts", "Sharing gifts with the children", 389, 264),
  img("outreach", "presenting-donations", "Presenting donations at The Potter's Village", 387, 258),
  img("outreach", "donated-items", "Items donated to The Potter's Village", 366, 249),
  img("outreach", "with-the-children", "Spending time with the children", 366, 263),
  img("outreach", "potters-village-certificate", "Certificate of honour from The Potter's Village (Home) – Ghana, 26.12.2025", 1154, 836),
];

export const galleryTags: { id: GalleryItem["tag"] | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "2026", label: "2026 · The Altar" },
  { id: "2025", label: "2025 · El Bethel" },
  { id: "earlier", label: "Earlier editions" },
  { id: "outreach", label: "Outreach" },
];
