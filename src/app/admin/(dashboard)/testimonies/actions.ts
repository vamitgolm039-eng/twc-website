"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { refreshSite, str, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isOurImage, removeTestimonyFile, testimonyMedia } from "@/lib/testimony-media";

export async function setTestimony(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  const id = String(fd.get("id"));
  const status = String(fd.get("status") ?? "");
  const featured = fd.get("featured");
  const patch: Record<string, unknown> = {};
  if (["pending", "approved", "rejected"].includes(status)) patch.status = status;
  if (featured === "true" || featured === "false") patch.featured = featured === "true";
  if (patch.status && patch.status !== "approved") patch.featured = false;
  if (Object.keys(patch).length) await staff.supabase.from("testimonies").update(patch).eq("id", id);
  refreshSite();
  revalidatePath("/admin/testimonies");
}

export async function editTestimony(id: string, _: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  const name = str(fd, "name");
  const body = str(fd, "body");
  if (name.length < 2) return { error: "Add a name." };
  const { data: row } = await staff.supabase.from("testimonies").select("id, video_url").eq("id", id).maybeSingle();
  // With a recording or a screenshot the words are optional.
  if (body.length > 3000 || (body.length < 10 && !(row && testimonyMedia(row)))) return { error: "The testimony should be between 10 and 3,000 characters." };
  const { error } = await staff.supabase.from("testimonies").update({ name: name.slice(0, 80), body }).eq("id", id);
  if (error) return { error: `Couldn't save: ${error.message}` };
  refreshSite();
  return { ok: "Saved." };
}

export async function deleteTestimony(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  const { data: gone } = await staff.supabase.from("testimonies").delete().eq("id", String(fd.get("id"))).select("video_url");
  const db = getSupabaseAdmin();
  if (db && gone?.[0]) await removeTestimonyFile(db, gone[0].video_url);
  refreshSite();
  revalidatePath("/admin/testimonies");
}

/** Admins only: puts a screenshot (e.g. a WhatsApp message) on the Testimonies page. */
export async function addScreenshot(_: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction("admin");
  if ("error" in staff) return staff;
  const name = str(fd, "name").slice(0, 80);
  const image = str(fd, "image");
  const body = str(fd, "body");
  const year = str(fd, "edition");
  if (!isOurImage(image) || image.length > 290) return { error: "Upload the screenshot first." };
  if (name.length < 2) return { error: "Add a name (a first name, or “A worshipper”)." };
  if (body.length > 3000) return { error: "Please keep the words under 3,000 characters." };
  if (fd.get("permission") !== "on") return { error: "Please confirm the person agreed and no phone number is showing." };
  const db = getSupabaseAdmin(); // new testimonies are added by the server, after the admin check above
  if (!db) return { error: "The database isn't connected." };
  const { error } = await db.from("testimonies").insert({
    name,
    email: staff.profile.email,
    edition_year: /^\d{4}$/.test(year) ? Number(year) : null,
    body,
    status: "approved",
    video_url: `image:${image}`,
  });
  if (error) return { error: `Couldn't save: ${error.message}` };
  refreshSite();
  redirect("/admin/testimonies?status=approved&added=1");
}
