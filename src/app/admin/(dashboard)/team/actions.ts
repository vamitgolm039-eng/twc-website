"use server";

import { z } from "zod";
import { str, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { logActivity } from "@/lib/activity";

const roleSchema = z.enum(["admin", "editor"]);

async function adminCount() {
  const db = getSupabaseAdmin()!;
  const { count } = await db.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
  return count ?? 0;
}

export async function addMember(_: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction("admin");
  if ("error" in staff) return staff;
  const db = getSupabaseAdmin();
  if (!db) return { error: "SUPABASE_SERVICE_ROLE_KEY is missing in Vercel (Settings → Environment Variables)." };

  const parsed = z
    .object({
      full_name: z.string().min(2, "Add their name.").max(120),
      email: z.email("Enter a valid email address."),
      role: roleSchema,
      password: z.string().min(10, "The temporary password needs at least 10 characters."),
    })
    .safeParse({ full_name: str(fd, "full_name"), email: str(fd, "email").toLowerCase(), role: str(fd, "role"), password: String(fd.get("password") ?? "") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const d = parsed.data;

  // Reuse the login if this email already has one; otherwise create it (already confirmed).
  let userId: string | undefined;
  const created = await db.auth.admin.createUser({ email: d.email, password: d.password, email_confirm: true, user_metadata: { full_name: d.full_name } });
  if (created.data.user) {
    userId = created.data.user.id;
  } else {
    for (let page = 1; page <= 20 && !userId; page++) {
      const { data } = await db.auth.admin.listUsers({ page, perPage: 200 });
      userId = data.users.find((u) => u.email?.toLowerCase() === d.email)?.id;
      if (data.users.length < 200) break;
    }
    if (!userId) return { error: `Couldn't create the login: ${created.error?.message ?? "unknown error"}` };
  }

  const { error } = await db.from("profiles").upsert({ id: userId, email: d.email, full_name: d.full_name, role: d.role }, { onConflict: "id" });
  if (error) return { error: `Couldn't give access: ${error.message}` };
  await logActivity(staff, "gave access to", "Team access", `${d.full_name} (${d.email})`, `role: ${d.role}`);
  revalidatePath("/admin/team");
  return {
    ok: created.data.user
      ? `${d.full_name} can now sign in at /admin/login with ${d.email} and the temporary password. Ask them to change it under My account.`
      : `${d.email} already had a login, so their existing password still works. They now have ${d.role} access.`,
  };
}

export async function changeRole(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) return;
  const id = String(fd.get("id"));
  const role = roleSchema.safeParse(fd.get("role"));
  if (!role.success) return;
  if (id === staff.user.id) return; // can't demote yourself
  const { data: target } = (await getSupabaseAdmin()?.from("profiles").update({ role: role.data }).eq("id", id).select("email").maybeSingle()) ?? {};
  await logActivity(staff, "changed the role of", "Team access", target?.email ?? id, `role: ${role.data}`);
  revalidatePath("/admin/team");
}

export async function removeMember(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) return;
  const id = String(fd.get("id"));
  const db = getSupabaseAdmin();
  if (!db || id === staff.user.id) return;
  const { data: target } = await db.from("profiles").select("role, email").eq("id", id).maybeSingle();
  if (target?.role === "admin" && (await adminCount()) <= 1) return;
  // Deleting the login also removes their profile, so they can no longer sign in.
  await db.auth.admin.deleteUser(id);
  await logActivity(staff, "removed", "Team access", target?.email ?? id);
  revalidatePath("/admin/team");
}

/** For a team member who lost or changed their phone: removes their authenticator so they set it up again at next sign-in. */
export async function resetTwoStep(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) return;
  const id = String(fd.get("id"));
  const db = getSupabaseAdmin();
  if (!db || id === staff.user.id) return;
  const { data } = await db.auth.admin.mfa.listFactors({ userId: id });
  for (const f of data?.factors ?? []) await db.auth.admin.mfa.deleteFactor({ userId: id, id: f.id });
  const { data: target } = await db.from("profiles").select("email").eq("id", id).maybeSingle();
  await logActivity(staff, "reset two-step login for", "Team access", target?.email ?? id);
  revalidatePath("/admin/team");
}
