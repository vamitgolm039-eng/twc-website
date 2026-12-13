import "server-only";
import { groupChurches } from "@/lib/churches";
import { publicName, watchSlots, type WatchSlot } from "@/lib/prayer-watch";
import { cache } from "react";
import { editions as starterEditions, type Edition } from "@/data/editions";
import { activities as starterActivities, events as starterEvents, type Activity, type EventItem } from "@/data/events";
import { gallery as starterGallery, type GalleryItem } from "@/data/gallery";
import { founder as starterFounder, outreachGoal as starterGoal, site, team as starterTeam, type OutreachGoal, type TeamUnit } from "@/data/site";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getSupabasePublic } from "@/lib/supabase/server";

// Everything public pages read from the database goes through here.
// If Supabase isn't set up yet, a table is empty, or a query fails, the built-in starter content is used,
// so the website never breaks because of the database.

/* ---------- row types and mappers (also used by the admin) ---------- */

export type EventRow = {
  id: string;
  slug: string;
  title: string;
  theme: string;
  scripture: string;
  tagline: string | null;
  description: string;
  starts_at: string | null;
  ends_at: string | null;
  time_label: string;
  venue: string;
  venue_map_query: string;
  ministers: string[];
  fee: number | string | null;
  registration_open: boolean;
  published: boolean;
  flyer: string | null;
  created_at?: string;
};

export const eventFromRow = (r: EventRow): EventItem => ({
  slug: r.slug,
  title: r.title,
  theme: r.theme,
  scripture: r.scripture,
  tagline: r.tagline ?? undefined,
  startsAt: r.starts_at,
  endsAt: r.ends_at,
  timeLabel: r.time_label,
  venue: r.venue,
  venueMapQuery: r.venue_map_query || r.venue,
  ministers: r.ministers ?? [],
  description: r.description,
  fee: r.fee === null || r.fee === "" ? null : Number(r.fee) || null,
  registrationOpen: r.registration_open,
  flyer: r.flyer || null,
});

export type EditionRow = {
  year: number;
  number: number;
  theme: string;
  scripture: string;
  tagline: string | null;
  date: string;
  time_label: string;
  venue: string;
  summary: string;
  flyer: string;
  ministers: string[];
  also_ministering: string[];
  minister_photos: Record<string, string>;
  highlights: string[];
  videos: Edition["videos"];
  youtube: string[];
  published: boolean;
  updated_at?: string;
};

export const editionFromRow = (r: EditionRow): Edition => ({
  year: r.year,
  number: r.number,
  theme: r.theme,
  scripture: r.scripture,
  tagline: r.tagline ?? undefined,
  date: r.date,
  time: r.time_label,
  venue: r.venue,
  ministers: r.ministers ?? [],
  alsoMinistering: r.also_ministering ?? [],
  ministerPhotos: r.minister_photos ?? {},
  flyer: r.flyer,
  summary: r.summary,
  highlights: r.highlights ?? [],
  videos: Array.isArray(r.videos) ? r.videos : [],
  youtube: r.youtube ?? [],
});

export const editionToRow = (e: Edition): Omit<EditionRow, "updated_at"> => ({
  year: e.year,
  number: e.number,
  theme: e.theme,
  scripture: e.scripture,
  tagline: e.tagline ?? null,
  date: e.date,
  time_label: e.time,
  venue: e.venue,
  summary: e.summary,
  flyer: e.flyer,
  ministers: e.ministers,
  also_ministering: e.alsoMinistering,
  minister_photos: e.ministerPhotos,
  highlights: e.highlights,
  videos: e.videos,
  youtube: e.youtube,
  published: true,
});

/* ---------- events ---------- */

function pickNext(list: EventItem[], now = new Date()): EventItem | null {
  const upcoming = list.filter((e) => !e.startsAt || new Date(e.endsAt ?? e.startsAt) > now);
  upcoming.sort((a, b) => {
    if (!a.startsAt) return 1;
    if (!b.startsAt) return -1;
    return new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();
  });
  return upcoming[0] ?? null;
}

const getPublishedEvents = cache(async (): Promise<EventItem[]> => {
  const db = getSupabasePublic();
  if (!db) return starterEvents;
  const { data, error } = await db.from("events").select("*").eq("published", true);
  if (error) {
    console.warn("[content] events:", error.message);
    return starterEvents;
  }
  return (data as EventRow[]).map(eventFromRow);
});

/** The next upcoming published event (an event with no date yet counts as upcoming). */
export const getNextEvent = cache(async () => pickNext(await getPublishedEvents()));

/** When an event is over: its end time, or 9 hours after it starts (8 PM to 5 AM). */
export const eventEnd = (e: EventItem) => new Date(e.endsAt ?? new Date(new Date(e.startsAt!).getTime() + 9 * 3600 * 1000).toISOString());

/** True from when an event has a date until it starts: the prayer watch is open. */
export const watchIsOpen = (e: EventItem | null): e is EventItem => !!e?.startsAt && new Date(e.startsAt).getTime() > Date.now();

/** True for `days` days after an event finishes. */
export const endedWithin = (e: EventItem | null, days: number) => !!e?.startsAt && Date.now() - eventEnd(e).getTime() < days * 24 * 3600 * 1000;

/** The most recent published event that has already finished. */
export const getLastEvent = cache(async () => {
  const now = Date.now();
  const past = (await getPublishedEvents()).filter((e) => e.startsAt && eventEnd(e).getTime() <= now);
  past.sort((a, b) => eventEnd(b).getTime() - eventEnd(a).getTime());
  return past[0] ?? null;
});

export async function getEventBySlug(slug: string) {
  return (await getPublishedEvents()).find((e) => e.slug === slug) ?? null;
}

/* ---------- editions ---------- */

export const getEditions = cache(async (): Promise<Edition[]> => {
  const db = getSupabasePublic();
  if (!db) return starterEditions;
  const { data, error } = await db.from("editions").select("*").eq("published", true).order("year", { ascending: false });
  if (error || !data?.length) {
    if (error) console.warn("[content] editions:", error.message);
    return starterEditions;
  }
  return (data as EditionRow[]).map(editionFromRow);
});

export async function getEdition(year: number) {
  return (await getEditions()).find((e) => e.year === year);
}

/* ---------- announcement banner ---------- */

export type Announcement = { id: string; message: string; link_url: string | null; link_label: string | null; starts_at: string | null; ends_at: string | null; published: boolean; created_at: string };

export const getActiveAnnouncement = cache(async (): Promise<Announcement | null> => {
  const db = getSupabasePublic();
  if (!db) return null;
  const { data, error } = await db.from("announcements").select("*").eq("published", true).order("created_at", { ascending: false }).limit(20);
  if (error || !data) return null;
  const now = Date.now();
  return (
    (data as Announcement[]).find(
      (a) => (!a.starts_at || new Date(a.starts_at).getTime() <= now) && (!a.ends_at || new Date(a.ends_at).getTime() > now),
    ) ?? null
  );
});

/* ---------- site content: founder, team heads, featured video ---------- */

export type Founder = typeof starterFounder;
export type TeamHead = { name: string; head: string; photo: string };
export type Watch = { youtubeId: string; title: string; live?: boolean };

export const defaultWatch: Watch = { youtubeId: site.latestYoutubeId, title: "" };

const getSettings = cache(async (): Promise<Record<string, unknown>> => {
  const db = getSupabasePublic();
  if (!db) return {};
  const { data, error } = await db.from("site_settings").select("key, value");
  if (error || !data) return {};
  return Object.fromEntries(data.map((r: { key: string; value: unknown }) => [r.key, r.value]));
});

export async function getFounder(): Promise<Founder> {
  const v = (await getSettings()).founder as Partial<Founder> | undefined;
  return { ...starterFounder, ...v, story: Array.isArray(v?.story) ? v.story : starterFounder.story };
}

/** The ten units in their fixed order, with heads and photos filled in from the admin. */
export async function getTeam(): Promise<TeamUnit[]> {
  const heads = ((await getSettings()).team as TeamHead[] | undefined) ?? [];
  return starterTeam.map((t) => {
    const h = heads.find((x) => x.name === t.name);
    return h ? { ...t, head: h.head || "", photo: h.photo || "" } : t;
  });
}

export async function getWatch(): Promise<Watch> {
  const v = (await getSettings()).watch as Partial<Watch> | undefined;
  return { ...defaultWatch, ...v };
}

/** Outreaches and donations listed on /events. Managed in Admin > Outreach. */
export async function getOutreach(): Promise<Activity[]> {
  const v = (await getSettings()).outreach as Activity[] | undefined;
  return Array.isArray(v) ? v : starterActivities;
}

/** The outreach goal tracker on Home and /outreach. Managed in Admin > Outreach. */
export async function getOutreachGoal(): Promise<OutreachGoal> {
  const v = (await getSettings()).goal as Partial<OutreachGoal> | undefined;
  return { ...starterGoal, ...v };
}

/* ---------- gallery ---------- */

export type GalleryRow = {
  id: string;
  created_at?: string;
  sort: number;
  tag: string;
  type: GalleryItem["type"];
  src: string;
  poster: string | null;
  youtube_id: string | null;
  alt: string;
  w: number;
  h: number;
  featured: boolean;
  published: boolean;
};

export const galleryFromRow = (r: GalleryRow): GalleryItem => ({
  id: r.id,
  src: r.src,
  alt: r.alt,
  w: r.w,
  h: r.h,
  tag: r.tag,
  type: r.type,
  poster: r.poster ?? undefined,
  youtubeId: r.youtube_id ?? undefined,
  featured: r.featured,
});

export const galleryToRow = (g: GalleryItem, sort: number): Omit<GalleryRow, "id"> => ({
  sort,
  tag: g.tag,
  type: g.type,
  src: g.src,
  poster: g.poster ?? null,
  youtube_id: g.youtubeId ?? null,
  alt: g.alt,
  w: g.w,
  h: g.h,
  featured: false,
  published: true,
});

// Event photos under 900px on the long side look blurry on screen, so the public site hides them.
// Starter photos (paths starting "/") store their size at half the file's pixels; uploads store real pixels.
// Outreach photos, flyers and graphics are always shown. Uploading sharper originals brings photos back.
const SHARP_MIN_PX = 900;
export const isSharpEnough = (g: Pick<GalleryItem, "type" | "tag" | "src" | "w" | "h">) =>
  g.type !== "image" ||
  g.tag === "outreach" ||
  g.src.includes("/editions/") ||
  Math.max(g.w, g.h) * (g.src.startsWith("/") ? 2 : 1) >= SHARP_MIN_PX;

export const getGallery = cache(async (): Promise<GalleryItem[]> => (await getAllGallery()).filter(isSharpEnough));

const getAllGallery = cache(async (): Promise<GalleryItem[]> => {
  const db = getSupabasePublic();
  if (!db) return starterGallery;
  const { data, error } = await db
    .from("gallery_items")
    .select("*")
    .eq("published", true)
    .order("sort", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(2000);
  if (error || !data?.length) {
    if (error) console.warn("[content] gallery:", error.message);
    return starterGallery;
  }
  return (data as GalleryRow[]).map(galleryFromRow);
});

/* ---------- testimonies ---------- */

export type Testimony = { id: string; created_at: string; name: string; edition_year: number | null; body: string; featured: boolean; video_url?: string | null };

export const getTestimonies = cache(async (): Promise<Testimony[]> => {
  const db = getSupabasePublic();
  if (!db) return [];
  const { data, error } = await db
    .from("testimonies")
    .select("id, created_at, name, edition_year, body, featured, video_url")
    .eq("status", "approved")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(200)
    .then(async (r) =>
      // Before supabase/08_engagement.sql is run there is no video_url column: read without it.
      r.error
        ? await db
            .from("testimonies")
            .select("id, created_at, name, edition_year, body, featured")
            .eq("status", "approved")
            .order("featured", { ascending: false })
            .order("created_at", { ascending: false })
            .limit(200)
        : r,
    );
  if (error) {
    console.warn("[content] testimonies:", error.message);
    return [];
  }
  return data as Testimony[];
});

/* ---------- prayer wall ---------- */

export type Prayer = { id: string; created_at: string; name: string; body: string; status: "approved" | "answered"; prayed_count: number };

export const getPrayers = cache(async (): Promise<Prayer[]> => {
  const db = getSupabasePublic();
  if (!db) return [];
  const { data, error } = await db
    .from("prayer_requests")
    .select("id, created_at, name, body, status, prayed_count")
    .in("status", ["approved", "answered"])
    .order("created_at", { ascending: false })
    .limit(120);
  if (error) return []; // table not created yet
  return data as Prayer[];
});

/* ---------- impact numbers, playlist ---------- */

export type Impact = { worshippers: string; volunteers: string; given: string };
export const defaultImpact: Impact = { worshippers: "2,000+", volunteers: "", given: "" };

export async function getImpact(): Promise<Impact> {
  const v = (await getSettings()).impact as Partial<Impact> | undefined;
  return { ...defaultImpact, ...v };
}

export type Playlist = { youtubeList: string; spotify: string; title: string };
export async function getPlaylist(): Promise<Playlist> {
  const v = (await getSettings()).playlist as Partial<Playlist> | undefined;
  return { youtubeList: "", spotify: "", title: "", ...v };
}

/* ---------- who's coming ---------- */

/** Registrations for an event counted by region. Only totals leave the server, never names. */
export const getRegionCounts = cache(async (eventSlug: string): Promise<Record<string, number>> => {
  const db = getSupabaseAdmin();
  if (!db) return {};
  const { data, error } = await db.from("registrations").select("region").eq("event_slug", eventSlug).neq("status", "cancelled").limit(20000);
  if (error || !data) return {};
  const counts: Record<string, number> = {};
  for (const r of data as { region: string | null }[]) if (r.region) counts[r.region] = (counts[r.region] ?? 0) + 1;
  return counts;
});

/* ---------- prayer watch ---------- */

/** Who has signed up for each 30-minute slot before the event (first names only). */
export const getPrayerWatch = cache(async (ev: EventItem): Promise<WatchSlot[]> => {
  if (!ev.startsAt) return [];
  const slots = watchSlots(ev.startsAt).map((start) => ({ start, names: [] as string[], count: 0 }));
  const db = getSupabaseAdmin();
  if (!db) return slots;
  const { data, error } = await db.from("prayer_watch").select("slot_start, name").eq("event_slug", ev.slug).order("created_at").limit(5000);
  if (error || !data) return slots;
  const byTime = new Map(slots.map((s) => [new Date(s.start).getTime(), s]));
  for (const r of data as { slot_start: string; name: string }[]) {
    const slot = byTime.get(new Date(r.slot_start).getTime());
    if (!slot) continue;
    slot.count++;
    if (slot.names.length < 3) slot.names.push(publicName(r.name));
  }
  return slots;
});

/* ---------- churches in the house ---------- */

/**
 * The churches people registered from. Only the number is public for small churches:
 * a name is shown once two or more people typed it (so one person's typo or joke never appears).
 */
export const getChurches = cache(async (eventSlug: string): Promise<{ total: number; named: { name: string; count: number }[] }> => {
  const db = getSupabaseAdmin();
  if (!db) return { total: 0, named: [] };
  const { data, error } = await db.from("registrations").select("church").eq("event_slug", eventSlug).neq("status", "cancelled").not("church", "is", null).limit(20000);
  if (error || !data) return { total: 0, named: [] };
  return groupChurches((data as { church: string }[]).map((r) => r.church));
});
