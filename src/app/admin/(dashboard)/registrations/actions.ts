"use server";

import { redirect } from "next/navigation";
import { staffForAction } from "@/lib/auth";

const back = (fd: FormData) => {
  const r = String(fd.get("back") ?? "");
  return r.startsWith("/admin/registrations") ? r : "/admin/registrations";
};

export async function setRegistrationStatus(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  const status = String(fd.get("status"));
  if (!["confirmed", "cancelled", "pending_payment"].includes(status)) redirect(back(fd));
  await staff.supabase.from("registrations").update({ status }).eq("id", String(fd.get("id")));
  redirect(back(fd));
}

export async function deleteRegistration(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  await staff.supabase.from("registrations").delete().eq("id", String(fd.get("id")));
  redirect(back(fd));
}
