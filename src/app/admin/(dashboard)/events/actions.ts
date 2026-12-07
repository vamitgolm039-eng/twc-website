"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { bool, ghanaToIso, lines, refreshSite, safeImage, slugify, str, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";

const schema = z.object({
  title: z.string().min(3, "Give the event a title.").max(120),
  theme: z.string().max(120),
  scripture: z.string().max(120),
  tagline: z.string().max(160),
  description: z.string().max(1200),
  starts_at: z.string().nullable(),
  ends_at: z.string().nullable(),
  time_label: z.string().max(80),
  venue: z.string().max(200),
  venue_map_query: z.string().max(200),
  ministers: z.array(z.string().max(120)).max(60),
  fee: z.number().min(0).max(100000).nullable(),
  registration_open: z.boolean(),
  published: z.boolean(),
  flyer: z.string().max(500),
});

function read(fd: FormData) {
  const feeRaw = str(fd, "fee");
  const fee = feeRaw === "" ? null : Number(feeRaw);
  return {
    title: str(fd, "title"),
    theme: str(fd, "theme"),
    scripture: str(fd, "scripture"),
    tagline: str(fd, "tagline"),
    description: str(fd, "description"),
    starts_at: ghanaToIso(str(fd, "starts_at")),
    ends_at: ghanaToIso(str(fd, "ends_at")),
    time_label: str(fd, "time_label"),
    venue: str(fd, "venue"),
    venue_map_query: str(fd, "venue_map_query"),
    ministers: lines(str(fd, "ministers")),
    fee: fee === 0 ? null : fee,
    registration_open: bool(fd, "registration_open"),
    published: bool(fd, "published"),
    flyer: safeImage(str(fd, "flyer")),
  };
}

export async function saveEvent(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;

  const raw = read(fd);
  if (raw.fee !== null && Number.isNaN(raw.fee)) return { error: "Entry fee must be a number in GHS, or empty for free." };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const d = parsed.data;
  if (d.starts_at && d.ends_at && new Date(d.ends_at) <= new Date(d.starts_at)) return { error: "The end time must be after the start time." };
  if (d.ends_at && !d.starts_at) return { error: "Add a start date before an end date." };
  if (d.fee) return { error: "Online payment isn't switched on yet, so events must be free for now. Leave the entry fee empty." };

  const row = { ...d, tagline: d.tagline || null, flyer: d.flyer || null };

  if (id) {
    const { error } = await staff.supabase.from("events").update(row).eq("id", id);
    if (error) return { error: `Couldn't save: ${error.message}` };
  } else {
    const year = d.starts_at ? new Date(d.starts_at).getUTCFullYear() : "";
    const slug = slugify(str(fd, "slug") || `${d.title}${year && !d.title.includes(String(year)) ? `-${year}` : ""}`);
    if (!slug) return { error: "Add a web address (slug) using letters and numbers." };
    const { error } = await staff.supabase.from("events").insert({ ...row, slug });
    if (error) {
      if (error.code === "23505") return { error: `The web address "${slug}" is already used by another event. Choose a different one.` };
      return { error: `Couldn't create the event: ${error.message}` };
    }
  }
  refreshSite();
  redirect(`/admin/events?msg=${id ? "saved" : "created"}`);
}

export async function deleteEvent(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  const id = String(fd.get("id") ?? "");
  const { data: ev } = await staff.supabase.from("events").select("slug").eq("id", id).maybeSingle();
  if (!ev) redirect("/admin/events");
  const { count } = await staff.supabase.from("registrations").select("id", { count: "exact", head: true }).eq("event_slug", ev.slug);
  if (count) redirect(`/admin/events/${id}?blocked=${count}`);
  await staff.supabase.from("events").delete().eq("id", id);
  refreshSite();
  redirect("/admin/events?msg=deleted");
}

export async function togglePublished(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  await staff.supabase.from("events").update({ published: fd.get("published") === "true" }).eq("id", String(fd.get("id")));
  refreshSite();
  redirect("/admin/events?msg=saved");
}
