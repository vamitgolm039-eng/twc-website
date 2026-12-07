"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { refreshSite, str, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";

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
  if (body.length < 10 || body.length > 3000) return { error: "The testimony should be between 10 and 3,000 characters." };
  const { error } = await staff.supabase.from("testimonies").update({ name: name.slice(0, 80), body }).eq("id", id);
  if (error) return { error: `Couldn't save: ${error.message}` };
  refreshSite();
  return { ok: "Saved." };
}

export async function deleteTestimony(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  await staff.supabase.from("testimonies").delete().eq("id", String(fd.get("id")));
  refreshSite();
  revalidatePath("/admin/testimonies");
}
