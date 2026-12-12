// Upcoming events are managed from the admin dashboard (Admin > Events) and stored in Supabase.
// The next upcoming published event shows automatically on Home and /events.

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
  fee: number | null; // in GHS; null = free
  registrationOpen: boolean;
  flyer: string | null;
};

// Fallback used only when Supabase isn't connected: no event, so the site shows "details coming soon".
export const events: EventItem[] = [];

export const experience = {
  expect: [
    "An all-night atmosphere of worship and prayer, from 8 PM until dawn.",
    "Ministers in song and in the Word, and room to respond to God freely.",
    "Christians from every denomination, and friends who are curious about Jesus.",
    "Free entry. Registration simply helps us plan seats, security and refreshments.",
  ],
  schedule: [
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
    { q: "Can I leave before 5 AM?", a: "Yes, you're free to leave whenever you need to. Please plan safe transport home, especially late at night." },
    { q: "How can I support?", a: "You can give, volunteer, or partner with us as a sponsor. See the Give and Volunteer pages, or call 053 885 0032." },
  ],
};

// Everything TWC does besides the convocations: outreaches, donations, visits.
// Convocations come from editions.ts; both are listed together under "All our activities" on /events.
export type Activity = {
  kind: "Outreach" | "Donation" | "Visit" | "Programme";
  title: string;
  date: string; // ISO date
  place: string;
  summary: string;
  image: string;
  href?: string;
};

export const activities: Activity[] = [
  {
    kind: "Outreach",
    title: "Donation to The Potter's Village",
    date: "2025-12-26",
    place: "The Potter's Village (Home) – Ghana",
    summary: "The team visited the children with gifts and donations, and was honoured with a certificate of appreciation.",
    image: "/images/gallery/outreach/potters-village-group.jpg",
    href: "/outreach",
  },
];
