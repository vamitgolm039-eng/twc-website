import type { Edition } from "@/data/editions";

export type MinisterEntry = {
  name: string;
  photo?: string;
  years: { year: number; theme: string }[]; // oldest first
};

// Everyone who has ministered at TWC, built from the editions (no separate list to keep up to date).
// Most appearances first, then alphabetical; the newest photo wins.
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
  return [...byName.values()].sort((a, b) => b.years.length - a.years.length || a.name.localeCompare(b.name));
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

// Where to aim the crop for portraits whose subject is off-centre in the original photo.
export const photoPosition = (src: string) => (src.includes("stevebryte-makafui") ? "object-[72%_top]" : "object-top");
