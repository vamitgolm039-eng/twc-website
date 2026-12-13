"use server";

import { z } from "zod";
import { refreshSite, safeImage, safeLink, str, bool, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";

const NEEDS_UPDATE =
  "The database needs a one-time update before this can be saved. Run supabase/07_outreach.sql in Supabase (SQL Editor), then try again.";

async function put(key: "outreach" | "goal", value: unknown): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  const { error } = await staff.supabase.from("site_settings").upsert({ key, value }, { onConflict: "key" });
  if (error) return { error: error.message.includes("site_settings_key_check") ? NEEDS_UPDATE : `Couldn't save: ${error.message}` };
  refreshSite();
  return { ok: "Saved. The website has been updated." };
}

const activity = z.object({
  kind: z.enum(["Outreach", "Donation", "Visit", "Programme"]),
  title: z.string().min(1).max(120),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Every outreach needs a date."),
  place: z.string().max(160),
  summary: z.string().max(600),
  image: z.string().min(1, "Every outreach needs a photo.").max(500),
  href: z.string().max(300).optional(),
});

export async function saveOutreach(_: ActionState, fd: FormData): Promise<ActionState> {
  let raw: unknown;
  try {
    raw = JSON.parse(str(fd, "outreach_json") || "[]");
  } catch {
    return { error: "Couldn't read the list. Please try again." };
  }
  const parsed = z.array(activity).max(100).safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the list." };
  const items = parsed.data.map((a) => ({ ...a, image: safeImage(a.image), href: a.href ? (safeLink(a.href) ?? "") : "" }));
  const missing = items.find((a) => !a.image);
  if (missing) return { error: `Add a photo for "${missing.title}".` };
  return put("outreach", items);
}

export async function saveGoal(_: ActionState, fd: FormData): Promise<ActionState> {
  const num = (k: string) => Number(str(fd, k) || 0);
  const v = {
    active: bool(fd, "active"),
    title: str(fd, "title").slice(0, 120),
    description: str(fd, "description").slice(0, 400),
    target: num("target"),
    given: num("given"),
    unit: str(fd, "unit").slice(0, 30) || "items",
    costPerUnit: num("costPerUnit"),
    deadline: str(fd, "deadline"),
    image: safeImage(str(fd, "image")),
  };
  if (![v.target, v.given, v.costPerUnit].every((n) => Number.isFinite(n) && n >= 0)) return { error: "Numbers can't be negative." };
  if (v.active && (!v.title || v.target <= 0)) return { error: "To show the tracker, add a title and a target above zero." };
  if (v.deadline && !/^\d{4}-\d{2}-\d{2}$/.test(v.deadline)) return { error: "Please pick a valid deadline." };
  return put("goal", v);
}
