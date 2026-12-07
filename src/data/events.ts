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
  fee: number | null; // in GHS; null = free
  registrationOpen: boolean;
  flyer: string | null;
};

// Empty until the next convocation is announced. From Phase 2 the admin dashboard fills this in;
// until then the site shows a "details coming soon" state with a notify-me signup.
// Example of a filled-in event (prices are in GHS):
// {
//   slug: "twc-2027", title: "The Worship Convocation 2027", theme: "…", scripture: "…",
//   startsAt: "2027-11-05T20:00:00Z", endsAt: "2027-11-06T05:00:00Z", timeLabel: "Friday, 8 PM – 5 AM",
//   venue: "…", venueMapQuery: "…, Accra", ministers: ["…"], description: "…",
//   fee: null, registrationOpen: true, flyer: "/images/editions/2027-flyer.jpg",
// }
export const events: EventItem[] = [];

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
