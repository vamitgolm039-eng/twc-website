"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { bool, refreshSite, str, youtubeId, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";
import { seedGallery } from "./seed";

const tagSchema = z.string().regex(/^(\d{4}|journey|outreach)$/, "Choose where these belong.");
const mediaPrefix = () => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/`;

/** Called by the uploader after the photos are in Storage. New photos go to the top of their group. */
export async function addPhotos(tag: string, items: { src: string; w: number; h: number; alt: string }[]): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  if (!tagSchema.safeParse(tag).success) return { error: "Choose where these photos belong." };
  const parsed = z
    .array(z.object({ src: z.string().startsWith(mediaPrefix()), w: z.number().int().positive(), h: z.number().int().positive(), alt: z.string().max(200) }))
    .min(1)
    .max(100)
    .safeParse(items);
  if (!parsed.success) return { error: "Some photos didn't upload properly. Please try again." };

  await seedGallery(staff.supabase);
  const { data: first } = await staff.supabase.from("gallery_items").select("sort").order("sort").limit(1).maybeSingle();
  const top = (first?.sort ?? 0) - parsed.data.length - 1;
  const { error } = await staff.supabase
    .from("gallery_items")
    .insert(parsed.data.map((p, i) => ({ ...p, tag, type: "image", sort: top + i })));
  if (error) return { error: `Couldn't add the photos: ${error.message}` };
  refreshSite();
  revalidatePath("/admin/gallery");
  return { ok: `${parsed.data.length} photo${parsed.data.length === 1 ? "" : "s"} added to the gallery.` };
}

export async function addYoutube(_: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  const id = youtubeId(str(fd, "link"));
  if (!id) return { error: "Paste a YouTube link, e.g. https://youtube.com/shorts/…" };
  const tag = str(fd, "tag");
  if (!tagSchema.safeParse(tag).success) return { error: "Choose where this clip belongs." };
  const vertical = str(fd, "shape") !== "wide";

  await seedGallery(staff.supabase);
  const { data: first } = await staff.supabase.from("gallery_items").select("sort").order("sort").limit(1).maybeSingle();
  const { error } = await staff.supabase.from("gallery_items").insert({
    tag,
    type: "youtube",
    youtube_id: id,
    src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    alt: str(fd, "alt").slice(0, 200) || "Clip from The Worship Convocation",
    w: vertical ? 540 : 480,
    h: vertical ? 960 : 270,
    sort: (first?.sort ?? 0) - 1,
  });
  if (error) return { error: `Couldn't add the clip: ${error.message}` };
  refreshSite();
  revalidatePath("/admin/gallery");
  return { ok: "Clip added to the gallery." };
}

export async function updateItem(id: string, _: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  const tag = str(fd, "tag");
  if (!tagSchema.safeParse(tag).success) return { error: "Choose where this belongs." };
  const sort = Number(str(fd, "sort"));
  if (!Number.isInteger(sort)) return { error: "Position must be a whole number." };
  const { error } = await staff.supabase
    .from("gallery_items")
    .update({ tag, alt: str(fd, "alt").slice(0, 200), sort, featured: bool(fd, "featured"), published: bool(fd, "published") })
    .eq("id", id);
  if (error) return { error: `Couldn't save: ${error.message}` };
  refreshSite();
  redirect(`/admin/gallery?tag=${tag}&msg=saved`);
}

export async function toggleItem(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  const field = String(fd.get("field"));
  if (field !== "featured" && field !== "published") return;
  await staff.supabase.from("gallery_items").update({ [field]: fd.get("value") === "true" }).eq("id", String(fd.get("id")));
  refreshSite();
  revalidatePath("/admin/gallery");
}

export async function deleteItem(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  const id = String(fd.get("id"));
  const { data } = await staff.supabase.from("gallery_items").select("src, tag").eq("id", id).maybeSingle();
  if (!data) redirect("/admin/gallery");
  const { count } = await staff.supabase.from("gallery_items").select("id", { count: "exact", head: true });
  if ((count ?? 0) <= 1) redirect("/admin/gallery"); // keep at least one, or the site falls back to the built-in gallery
  await staff.supabase.from("gallery_items").delete().eq("id", id);
  // Remove the file too if it was uploaded through the dashboard.
  if (data.src.startsWith(mediaPrefix())) await staff.supabase.storage.from("media").remove([data.src.slice(mediaPrefix().length)]);
  refreshSite();
  redirect(`/admin/gallery?tag=${data.tag}&msg=deleted`);
}
