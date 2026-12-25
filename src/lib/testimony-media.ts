import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { youtubeId } from "@/lib/admin";
import { UPLOAD_PATH, type UploadKind } from "@/lib/testimony-upload";

// The "video_url" column of a testimony holds one of:
//   a link the visitor pasted            https://...
//   a recording uploaded on the site     upload:audio/<id>.m4a  or  upload:video/<id>.mp4   (private until approved)
//   a screenshot added by an admin       image:https://...

/** Private storage folder for visitors' recordings. Created by supabase/11_testimony_uploads.sql. */
export const TESTIMONY_BUCKET = "testimony-uploads";

export type TestimonyMedia =
  | { kind: "youtube"; id: string }
  | { kind: UploadKind; src: string }
  | { kind: "image"; src: string }
  | { kind: "link"; href: string };

/** The storage path of an uploaded recording, or null. */
export function uploadPath(value: string | null | undefined): string | null {
  const p = value?.startsWith("upload:") ? value.slice(7) : "";
  return UPLOAD_PATH.test(p) ? p : null;
}

export function testimonyMedia(t: { id: string; video_url?: string | null }): TestimonyMedia | null {
  const v = t.video_url;
  if (!v) return null;
  const path = uploadPath(v);
  if (path) return { kind: path.split("/")[0] as UploadKind, src: `/api/testimony/media/${t.id}` };
  if (v.startsWith("image:https://")) return { kind: "image", src: v.slice(6) };
  const yt = youtubeId(v);
  if (yt) return { kind: "youtube", id: yt };
  return v.startsWith("https://") ? { kind: "link", href: v } : null;
}

const publicMedia = () => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;

/** True for images uploaded through the dashboard, false for anything else. */
export const isOurImage = (url: string) => url.startsWith(publicMedia()) && !/[\s"'<>]/.test(url);

/** Deletes the recording or screenshot that belongs to a testimony. */
export async function removeTestimonyFile(db: SupabaseClient, value: string | null | undefined) {
  const path = uploadPath(value);
  if (path) await db.storage.from(TESTIMONY_BUCKET).remove([path]);
  else if (value?.startsWith("image:") && isOurImage(value.slice(6))) {
    await db.storage.from("media").remove([decodeURIComponent(value.slice(6 + publicMedia().length))]);
  }
}

/** Removes recordings that were uploaded over a day ago but never sent with a testimony. */
export async function cleanUnusedUploads(db: SupabaseClient) {
  const { data: rows, error } = await db.from("testimonies").select("video_url").like("video_url", "upload:%").limit(5000);
  if (error || !rows || rows.length === 5000) return 0; // never delete unless we are sure what is in use
  const used = new Set(rows.map((r) => uploadPath(r.video_url)));
  const old: string[] = [];
  for (const kind of ["audio", "video"]) {
    const { data } = await db.storage.from(TESTIMONY_BUCKET).list(kind, { limit: 1000 });
    for (const f of data ?? []) {
      const path = `${kind}/${f.name}`;
      if (UPLOAD_PATH.test(path) && !used.has(path) && f.created_at && Date.now() - new Date(f.created_at).getTime() > 24 * 3600 * 1000) old.push(path);
    }
  }
  if (old.length) await db.storage.from(TESTIMONY_BUCKET).remove(old);
  return old.length;
}
