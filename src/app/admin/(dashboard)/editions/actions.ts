"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { bool, lines, paragraphs, refreshSite, safeImage, str, youtubeId, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";
import { seedEditions } from "./seed";

const schema = z.object({
  year: z.number().int().min(2020, "Enter a valid year.").max(2100, "Enter a valid year."),
  number: z.number().int().min(1, "Edition number must be 1 or more.").max(200),
  theme: z.string().min(2, "Add the theme.").max(120),
  scripture: z.string().max(120),
  tagline: z.string().max(160),
  date: z.iso.date("Add the date."),
  time_label: z.string().max(80),
  venue: z.string().max(200),
  summary: z.string().max(2000),
  flyer: z.string().max(500),
  published: z.boolean(),
});

export async function saveEdition(existingYear: number | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;

  const parsed = schema.safeParse({
    year: existingYear ?? Number(str(fd, "year")),
    number: Number(str(fd, "number")),
    theme: str(fd, "theme"),
    scripture: str(fd, "scripture"),
    tagline: str(fd, "tagline"),
    date: str(fd, "date"),
    time_label: str(fd, "time_label"),
    venue: str(fd, "venue"),
    summary: paragraphs(str(fd, "summary")).join("\n\n"),
    flyer: safeImage(str(fd, "flyer")),
    published: bool(fd, "published"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const d = parsed.data;
  if (!existingYear && new Date(d.date).getUTCFullYear() !== d.year) return { error: "The date should be in the same year as the edition." };

  const people = z.array(z.object({ name: z.string().min(1).max(120), photo: z.string().max(500) })).max(60);
  let ministers: { name: string; photo: string }[] = [];
  let also: { name: string; photo: string }[] = [];
  try {
    ministers = people.parse(JSON.parse(str(fd, "ministers_json") || "[]"));
    also = people.parse(JSON.parse(str(fd, "also_json") || "[]"));
  } catch {
    return { error: "Couldn't read the ministers list. Please check the names." };
  }

  const ytLines = lines(str(fd, "youtube"));
  const youtube = ytLines.map(youtubeId);
  const bad = ytLines.find((_, i) => !youtube[i]);
  if (bad) return { error: `"${bad}" isn't a YouTube link we recognise. Paste the full video link.` };

  const row = {
    ...d,
    tagline: d.tagline || null,
    ministers: ministers.map((m) => m.name),
    // Photos for both lists live in one map, keyed by name.
    minister_photos: Object.fromEntries([...ministers, ...also].filter((m) => safeImage(m.photo)).map((m) => [m.name, m.photo])),
    also_ministering: also.map((m) => m.name),
    highlights: lines(str(fd, "highlights")),
    youtube: [...new Set(youtube as string[])],
  };

  if (existingYear) {
    const { error } = await staff.supabase.from("editions").update(row).eq("year", existingYear);
    if (error) return { error: `Couldn't save: ${error.message}` };
  } else {
    await seedEditions(staff.supabase);
    const { error } = await staff.supabase.from("editions").insert(row);
    if (error) {
      if (error.code === "23505") return { error: `There's already an edition for ${d.year}. Edit that one instead.` };
      return { error: `Couldn't create the edition: ${error.message}` };
    }
  }
  refreshSite();
  redirect(`/admin/editions?msg=${existingYear ? "saved" : "created"}`);
}

export async function deleteEdition(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  const { count } = await staff.supabase.from("editions").select("year", { count: "exact", head: true });
  // Keep at least one, otherwise the site falls back to the built-in list.
  if ((count ?? 0) <= 1) redirect("/admin/editions");
  await staff.supabase.from("editions").delete().eq("year", Number(fd.get("year")));
  refreshSite();
  redirect("/admin/editions?msg=deleted");
}
