"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { refreshSite } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";

export async function setPrayer(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  const status = String(fd.get("status") ?? "");
  if (["pending", "approved", "rejected", "answered"].includes(status)) {
    await staff.supabase.from("prayer_requests").update({ status }).eq("id", String(fd.get("id")));
  }
  refreshSite();
  revalidatePath("/admin/prayer");
}

export async function deletePrayer(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  await staff.supabase.from("prayer_requests").delete().eq("id", String(fd.get("id")));
  refreshSite();
  revalidatePath("/admin/prayer");
}

export async function removeWatch(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  await staff.supabase.from("prayer_watch").delete().eq("id", String(fd.get("id")));
  refreshSite();
  revalidatePath("/admin/prayer");
}
