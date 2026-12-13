import "server-only";
import { revalidatePath } from "next/cache";

export type ActionState = { error?: string; ok?: string } | null;

/** Refreshes every public page after a change in the admin. */
export function refreshSite() {
  revalidatePath("/", "layout");
}

export const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
export const bool = (fd: FormData, key: string) => fd.get(key) === "on" || fd.get(key) === "true";

/** One item per line, blanks removed. */
export const lines = (s: string) =>
  s
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** Paragraphs separated by blank lines. */
export const paragraphs = (s: string) =>
  s
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

/** Accepts a YouTube link (watch, youtu.be, shorts, live, embed) or a bare video ID. */
export function youtubeId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (!/(^|\.)youtube(-nocookie)?\.com$|(^|\.)youtu\.be$/.test(u.hostname)) return null;
    const v = u.searchParams.get("v");
    if (v && /^[\w-]{11}$/.test(v)) return v;
    const seg = u.pathname.split("/").filter(Boolean);
    const id = u.hostname.endsWith("youtu.be") ? seg[0] : ["shorts", "live", "embed", "v"].includes(seg[0]) ? seg[1] : null;
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** Ghana is on UTC all year, so a datetime-local value is stored as UTC. */
export const ghanaToIso = (local: string) => (local ? new Date(`${local}:00Z`).toISOString() : null);
export const isoToGhanaInput = (iso: string | null | undefined) => (iso ? new Date(iso).toISOString().slice(0, 16) : "");

/** Image fields hold either an uploaded Supabase URL or a site path such as /images/... */
export const safeImage = (s: string) => (s === "" || (s.startsWith("/") && !s.startsWith("//")) || s.startsWith("https://") ? s : "");

/** Links in announcements: site paths or https links only. */
export const safeLink = (s: string) => (s === "" || (s.startsWith("/") && !s.startsWith("//")) || s.startsWith("https://") ? s : null);

export const fmtDateTime = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Accra" }).format(new Date(iso))
    : "—";
