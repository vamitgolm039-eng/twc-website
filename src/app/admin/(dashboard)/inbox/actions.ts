"use server";

import { redirect } from "next/navigation";
import { staffForAction } from "@/lib/auth";

export async function markUnread(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  await staff.supabase.from("inbox").update({ read: false }).eq("id", String(fd.get("id")));
  redirect("/admin/inbox");
}

export async function deleteMessage(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  await staff.supabase.from("inbox").delete().eq("id", String(fd.get("id")));
  redirect("/admin/inbox?msg=deleted");
}
