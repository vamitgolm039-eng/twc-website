// Organisation-wide content. Source: TWC 2026 sponsorship proposal + 2026 flyers.
// Anything marked TODO is missing from the documents and needs your input.

export const site = {
  name: "The Worship Convocation",
  shortName: "TWC",
  tagline: "Where worship becomes surrender",
  description:
    "The Worship Convocation (TWC) is an interdenominational ministry of young people hosting all-night revivals of worship and prayer in Accra, Ghana, and serving the less privileged in our community.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "theworshipconvocation@gmail.com",
  phone: "0538850032",
  phoneDisplay: "053 885 0032",
  phoneIntl: "+233538850032",
  handle: "@theworshipconvocation",
  location: "Accra, Ghana",
  founded: 2023,
  // TODO: confirm each link. Handles are from the proposal ("@theworshipconvocation").
  socials: {
    youtube: "https://www.youtube.com/@theworshipconvocation", // TODO confirm
    instagram: "https://www.instagram.com/theworshipconvocation", // TODO confirm
    tiktok: "https://www.tiktok.com/@theworshipconvocation", // TODO confirm
    facebook: "", // TODO: add if you have one
  },
  // TODO: paste the ID of your latest YouTube video (the part after watch?v=) to embed it on Home.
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
    "The Worship Convocation (TWC) is a ministry made up of a team of interdenominational young people with a common vision: to hold periodic Christian revivals through worship events. The ministry began in 2023 and has organised three events with over 2,000 worshippers taking part (Colossians 3:16).",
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

// TODO: the documents do not include the founder's story. Replace this text.
export const founder = {
  name: "TODO: Founder's name",
  role: "Founder & Convener",
  photo: "",
  story: [
    "TODO: Tell the story of how The Worship Convocation began in 2023: the burden, the first gathering at Kinship Chapel International, and the vision for the years ahead.",
  ],
};

// TODO: the documents do not include the team. Add names, roles and photos (put photos in /public/images/team/).
export const team: { name: string; role: string; photo: string }[] = [
  { name: "TODO: Name", role: "TODO: Role", photo: "" },
  { name: "TODO: Name", role: "TODO: Role", photo: "" },
  { name: "TODO: Name", role: "TODO: Role", photo: "" },
  { name: "TODO: Name", role: "TODO: Role", photo: "" },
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
