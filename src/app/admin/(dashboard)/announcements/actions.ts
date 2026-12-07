"use server";

import { redirect } from "next/navigation";
import { bool, ghanaToIso, refreshSite, safeLink, str, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";

export async function saveAnnouncement(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;

  const message = str(fd, "message");
  if (message.length < 3) return { error: "Write the announcement message." };
  if (message.length > 200) return { error: "Keep the message under 200 characters so it fits on phones." };
  const link_url = safeLink(str(fd, "link_url"));
  if (link_url === null) return { error: "The link must start with https:// or be a page on this site, like /events." };
  const starts_at = ghanaToIso(str(fd, "starts_at"));
  const ends_at = ghanaToIso(str(fd, "ends_at"));
  if (starts_at && ends_at && new Date(ends_at) <= new Date(starts_at)) return { error: "The end time must be after the start time." };

  const row = { message, link_url: link_url || null, link_label: str(fd, "link_label").slice(0, 40) || null, starts_at, ends_at, published: bool(fd, "published") };
  const { error } = id
    ? await staff.supabase.from("announcements").update(row).eq("id", id)
    : await staff.supabase.from("announcements").insert(row);
  if (error) return { error: `Couldn't save: ${error.message}` };
  refreshSite();
  redirect(`/admin/announcements?msg=${id ? "saved" : "created"}`);
}

export async function toggleAnnouncement(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  await staff.supabase.from("announcements").update({ published: fd.get("published") === "true" }).eq("id", String(fd.get("id")));
  refreshSite();
  redirect("/admin/announcements?msg=saved");
}

export async function deleteAnnouncement(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  await staff.supabase.from("announcements").delete().eq("id", String(fd.get("id")));
  refreshSite();
  redirect("/admin/announcements?msg=deleted");
}
