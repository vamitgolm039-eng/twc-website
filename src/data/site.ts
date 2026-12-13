// Organisation-wide content. Source: TWC 2026 sponsorship proposal + 2026 flyers.
// Anything marked TODO is missing from the documents and needs your input.

export const site = {
  name: "The Worship Convocation",
  shortName: "TWC",
  tagline: "A convocation of worshippers",
  description:
    "The Worship Convocation (TWC) is an interdenominational ministry of young people hosting all-night revivals of worship and prayer in Accra, Ghana, and serving the less privileged in our community.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "theworshipconvocation@gmail.com",
  phone: "0538850032",
  phoneDisplay: "053 885 0032",
  phoneIntl: "+233538850032",
  whatsapp: "233538850032", // for wa.me links (country code, no +)
  handle: "@theworshipconvocation",
  location: "Accra, Ghana",
  founded: 2023,
  socials: {
    youtube: "https://www.youtube.com/@theworshipconvocation",
    instagram: "https://www.instagram.com/theworshipconvocation",
    tiktok: "https://www.tiktok.com/@theworshipconvocation",
    facebook: "https://www.facebook.com/868830169644816",
  },
  // Default YouTube video for the Watch section on the Gallery page (Admin > Site content can change it). Empty = the TWC'26 livestream.
  latestYoutubeId: "",
  bank: {
    bank: "Fidelity Bank",
    accountName: "The Worship Convocation LBG",
    accountNumber: "1050901268015",
    branch: "Oyarifa",
    swift: "FBLIGHAC",
  },
  momo: { network: "MTN Mobile Money", number: "053 885 0032" },
} as const;

export const conviction = {
  vision: {
    text: "To target and win souls for Christ by exuding love, spreading the gospel through music and worship.",
    ref: "Ephesians 4:12-16",
  },
  mission: {
    text: "Raising the banner of Christ through periodic revivals in word and worship by assembling a convocation of worshippers.",
    ref: "",
  },
  about: [
    "The Worship Convocation (TWC) is a ministry made up of a team of interdenominational young people with a common vision: to hold periodic Christian revivals through worship events. The ministry began in 2023 and has since hosted four convocations, gathering over 2,000 worshippers (Colossians 3:16).",
    "As part of our responsibility to society, we mobilise funds and resources for the deprived and less privileged in our community: orphans, widows, the aged, unemployed youth and others (James 1:27).",
  ],
  // What we believe / what the event is for (proposal, "The Worship Convocation Event")
  beliefs: [
    { text: "We bring Christians from every denomination, and those who do not yet believe, to tarry in an atmosphere of worship and prayer for extended hours, to build up the church and the body of Christ.", ref: "Luke 24:49" },
    { text: "We spread the gospel of Christ and look for the Holy Spirit to move through music and worship.", ref: "1 Corinthians 14:15" },
    { text: "We gather gospel ministers to minister to the congregation in song and in the Word through the night.", ref: "Ephesians 5:19-21" },
    { text: "We open our arms to all, and give a platform to upcoming yet anointed gospel ministers.", ref: "John 4:24" },
  ],
  objectives: [
    "Win more souls for Christ.",
    "Experience a worship revival in an atmosphere where God moves.",
    "Create an atmosphere for praying for extended hours.",
    "Create a place where people are free to express themselves and show gratitude to God.",
    "Raise funds for other Christ-centred programmes and our social responsibilities.",
    "Champion musical excellence and the passion to serve God with our talents.",
    "Build a godly and anointed choir that ministers to God through psalms and worship.",
    "Raise people who stand in prayer and worship and bless their local churches.",
    "Promote anointed yet lesser-known music ministers.",
  ],
};

// Founder's story: managed in Admin > Site content. Hidden on the About page until name and story are filled in.
export const founder: { name: string; role: string; photo: string; story: string[] } = {
  name: "",
  role: "Founder & Convener",
  photo: "", // e.g. "/images/team/founder.jpg"
  story: [],
};

// Teams in order of priority for the night itself. Heads and photos are added in Admin > Site content.
export type TeamUnit = { name: string; description: string; head: string; photo: string; icon: string };
export const team: TeamUnit[] = [
  { name: "Band & BVs", icon: "music", description: "Instrumentalists and backing vocalists who carry the sound of worship through the night.", head: "", photo: "" },
  { name: "Production", icon: "sliders", description: "Sound, lights, stage and live stream: the technical backbone of every convocation.", head: "", photo: "" },
  { name: "Protocol", icon: "shield", description: "Welcomes and looks after ministers, guests and partners from arrival to departure.", head: "", photo: "" },
  { name: "TWC Ushering", icon: "users", description: "Seats, guides and serves every worshipper so the house stays in order.", head: "", photo: "" },
  { name: "Health", icon: "heart", description: "First aid and medical support on the night, and our health outreaches.", head: "", photo: "" },
  { name: "Graphics & Media", icon: "camera", description: "Photography, video and design that capture and share what God does.", head: "", photo: "" },
  { name: "Publicity", icon: "megaphone", description: "Gets the word out on campuses, churches, radio and social media.", head: "", photo: "" },
  { name: "Main Volunteer Group", icon: "hands", description: "The wider family of volunteers who serve wherever they're needed.", head: "", photo: "" },
  { name: "Prayer", icon: "flame", description: "Prayer lead: covers the convocation in prayer before, during and after.", head: "", photo: "" },
  { name: "Communications", icon: "message", description: "Official announcements, enquiries and correspondence.", head: "", photo: "" },
];

export const initiatives = [
  "Orphanage donations",
  "Blood donation & medical screening",
  "Music training",
  "School fees funding",
  "High school outreaches",
  "Donations to widows, the aged and children with disabilities",
  "Awareness for cancer and kidney-related diseases",
  "Partnering with stakeholders and NGOs to build clinics and rehabilitation centres (long term)",
];

export const partners = {
  ministry: [
    // TODO: add ministry/church partners
  ] as { name: string; logo: string; url?: string }[],
  media: [
    { name: "Praise TV", logo: "/images/partners/praise-tv.jpg" },
    { name: "Sunny 88.7 FM", logo: "/images/partners/sunny-fm.jpg" },
    { name: "Agromonti", logo: "/images/partners/agromonti.jpg" },
    { name: "Impact", logo: "/images/partners/impact.jpg" },
  ],
  // Named in the proposal as past media partners (no logos supplied yet)
  pastMedia: ["Praise TV", "Footprint TV", "Dominion TV", "Homebase TV", "Sunny FM"],
};

// Starting values for the outreach goal tracker (Home and /outreach). Once saved in Admin > Outreach, the admin is the source.
// SAMPLE NUMBERS: replace with the real target from the outreach team.
export type OutreachGoal = {
  active: boolean;
  title: string;
  description: string;
  target: number;
  given: number;
  unit: string;
  costPerUnit: number;
  deadline: string;
  image: string;
};

export const outreachGoal: OutreachGoal = {
  active: false, // hidden until the real target is in
  title: "Back-to-school bags for 200 children",
  description: "Each bag holds exercise books, pens, a mathematical set, a water bottle and a uniform voucher, for children in a community school in Greater Accra.",
  target: 200,
  given: 73,
  unit: "bags",
  costPerUnit: 150, // GH₵ per bag, shown as "GH₵ 150 fills one bag"
  deadline: "2027-01-31",
  image: "/images/gallery/outreach/children-with-gifts.jpg",
};
