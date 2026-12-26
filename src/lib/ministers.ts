import type { Edition } from "@/data/editions";

export type MinisterEntry = {
  name: string;
  photo?: string;
  years: { year: number; theme: string }[]; // oldest first
};

// Popularity order, used among ministers whose latest convocation was the same year: the names most people know come first.
// Based on public followings (Instagram and YouTube, December 2026) and the team's own choice. Move a line up or down to change the order.
const WELL_KNOWN = [
  "Team Eternity Ghana",
  "Perez Musik",
  "Ps. Isaiah Fosu-Kwakye Jnr",
  "Kweku Teye",
  "Luigi Maclean",
  "Kofi Owusu Peprah",
  "Sandra Boakye-Duah",
  "Siisi Baidoo",
  "Enuonyam",
  "JOA",
  "Elvis Bentil",
  "Brian Kuffour",
  "The Lifted Music (TLM)",
  "Charles Dada",
  "AJ Arjarquah",
  "Ps. Newton",
  "Jason Anim Nyamekyeh",
  "Vivi Adjei",
  "Ama Glow",
  "Stevebryte Makafui",
];

// Everyone who has ministered at TWC, built from the editions (no separate list to keep up to date).
// Most recent appearance first, then best-known names, then most appearances, then alphabetical; the newest photo wins.
export function ministersFrom(editions: Edition[]): MinisterEntry[] {
  const byName = new Map<string, MinisterEntry>();
  for (const e of [...editions].sort((a, b) => a.year - b.year)) {
    for (const name of [...e.ministers, ...e.alsoMinistering]) {
      const m = byName.get(name) ?? { name, years: [] };
      if (!m.years.some((y) => y.year === e.year)) m.years.push({ year: e.year, theme: e.theme });
      if (e.ministerPhotos[name]) m.photo = e.ministerPhotos[name];
      byName.set(name, m);
    }
  }
  const latest = (m: MinisterEntry) => m.years[m.years.length - 1].year;
  const known = (m: MinisterEntry) => (WELL_KNOWN.includes(m.name) ? WELL_KNOWN.indexOf(m.name) : WELL_KNOWN.length);
  return [...byName.values()].sort((a, b) => latest(b) - latest(a) || known(a) - known(b) || b.years.length - a.years.length || a.name.localeCompare(b.name));
}

// Hours of worship from a time label like "Friday, 8 PM – 5 AM" (overnight) or "10 AM – 4 PM".
export function hoursOf(time: string): number | null {
  const m = time.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*[–-]\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (!m) return null;
  const to24 = (h: string, min: string | undefined, ap: string) => ((Number(h) % 12) + (ap.toUpperCase() === "PM" ? 12 : 0)) + Number(min ?? 0) / 60;
  const a = to24(m[1], m[2], m[3]);
  const b = to24(m[4], m[5], m[6]);
  const h = b > a ? b - a : b + 24 - a;
  return Math.round(h * 10) / 10;
}

export const initials = (name: string) =>
  name
    .replace(/^(Ps|Pastor|Rev|Dr|Apostle|Bishop)\.?\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
