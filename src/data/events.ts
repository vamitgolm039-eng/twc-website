// Upcoming events. In Phase 2 these move into Supabase and are managed from /admin;
// the next upcoming event then shows automatically on Home and /events.

export type EventItem = {
  slug: string;
  title: string;
  theme: string;
  scripture: string;
  tagline?: string;
  startsAt: string | null; // ISO date-time in Ghana time (UTC+0), or null if not announced yet
  endsAt: string | null;
  timeLabel: string;
  venue: string;
  venueMapQuery: string;
  ministers: string[];
  description: string;
  fee: number | null; // null = free
  registrationOpen: boolean;
  flyer: string | null;
};

export const events: EventItem[] = [
  {
    slug: "twc-2027",
    title: "The Worship Convocation 2027",
    theme: "TODO: Theme to be announced",
    scripture: "",
    startsAt: null, // TODO: e.g. "2027-11-05T20:00:00Z"
    endsAt: null,
    timeLabel: "All-night · 8 PM – 5 AM (TODO confirm)",
    venue: "TODO: Venue to be announced",
    venueMapQuery: "Accra, Ghana",
    ministers: [],
    description:
      "The fifth edition of The Worship Convocation. A night where Christians from every denomination gather to tarry in worship and prayer until morning. Register your interest and we will send you the date, venue and ministers as soon as they are announced.",
    fee: null,
    registrationOpen: true,
    flyer: null,
  },
];

export function getNextEvent(now = new Date()): EventItem | null {
  const upcoming = events.filter((e) => !e.startsAt || new Date(e.endsAt ?? e.startsAt) > now);
  upcoming.sort((a, b) => {
    if (!a.startsAt) return 1;
    if (!b.startsAt) return -1;
    return new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
  });
  return upcoming[0] ?? null;
}

export const experience = {
  expect: [
    "An all-night atmosphere of worship and prayer, from 8 PM until dawn.",
    "Ministers in song and in the Word, and room to respond to God freely.",
    "Christians from every denomination, and friends who are curious about Jesus.",
    "Free entry. Registration simply helps us plan seats, security and refreshments.",
  ],
  schedule: [
    { time: "7:30 PM", item: "Doors open · TODO confirm" },
    { time: "8:00 PM", item: "Opening prayer & praise" },
    { time: "Night", item: "Worship ministrations, the Word, prayer" },
    { time: "5:00 AM", item: "Closing prayer & benediction" },
  ],
  bring: [
    "Your Bible and a notebook",
    "A sweater or light jacket for the early hours",
    "Water and a light snack",
    "A friend who needs to encounter God",
  ],
  faqs: [
    { q: "Is it free?", a: "Yes. Entry to The Worship Convocation is free. If a special event ever carries a fee, it will be shown clearly on the registration form." },
    { q: "Do I need to register?", a: "Registration is not compulsory but it helps us plan. You will also receive reminders and any venue updates by email." },
    { q: "Can I come if I don't belong to a church?", a: "Absolutely. TWC is interdenominational and open to everyone." },
    { q: "Can I leave before 5 AM?", a: "Yes. Please plan safe transport. TODO: add any transport/parking guidance." },
    { q: "How can I support?", a: "You can give, volunteer, or partner with us as a sponsor. See the Give and Volunteer pages, or call 053 885 0032." },
  ],
};
