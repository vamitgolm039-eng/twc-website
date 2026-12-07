"use server";

import { z } from "zod";
import { team as units } from "@/data/site";
import { paragraphs, refreshSite, safeImage, str, youtubeId, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";

async function put(key: "founder" | "team" | "watch", value: unknown): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  const { error } = await staff.supabase.from("site_settings").upsert({ key, value }, { onConflict: "key" });
  if (error) return { error: `Couldn't save: ${error.message}` };
  refreshSite();
  return { ok: "Saved. The website has been updated." };
}

export async function saveFounder(_: ActionState, fd: FormData): Promise<ActionState> {
  const v = { name: str(fd, "name"), role: str(fd, "role") || "Founder & Convener", photo: safeImage(str(fd, "photo")), story: paragraphs(str(fd, "story")) };
  const ok = z.object({ name: z.string().max(120), role: z.string().max(120), photo: z.string().max(500), story: z.array(z.string().max(3000)).max(20) }).safeParse(v);
  if (!ok.success) return { error: "That story is too long. Keep it under about 20 paragraphs." };
  if (v.name && v.story.length === 0) return { error: "Add the story as well. The section only shows when both the name and story are filled in." };
  return put("founder", v);
}

export async function saveTeam(_: ActionState, fd: FormData): Promise<ActionState> {
  const value = units.map((u, i) => ({ name: u.name, head: str(fd, `head_${i}`).slice(0, 120), photo: safeImage(str(fd, `photo_${i}`)) }));
  return put("team", value);
}

export async function saveWatch(_: ActionState, fd: FormData): Promise<ActionState> {
  const link = str(fd, "video");
  const id = link ? youtubeId(link) : "";
  if (id === null) return { error: "That isn't a YouTube link we recognise. Paste the full video link." };
  return put("watch", { youtubeId: id, title: str(fd, "title").slice(0, 100) });
}
