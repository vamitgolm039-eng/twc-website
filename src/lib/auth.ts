import "server-only";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getSupabaseServer, supabaseConfigured } from "@/lib/supabase/server";

export type Role = "admin" | "editor";
export type Profile = { id: string; email: string; full_name: string | null; role: Role };
export type Staff = { supabase: SupabaseClient; user: User; profile: Profile };

/** The signed-in staff member, or null (signed out, or signed in without a staff role). */
export async function getStaff(): Promise<Staff | null | "no-role"> {
  if (!supabaseConfigured()) return null;
  const supabase = await getSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase.from("profiles").select("id, email, full_name, role").eq("id", data.user.id).maybeSingle();
  if (!profile) return "no-role";
  return { supabase, user: data.user, profile: profile as Profile };
}

/** For admin pages: redirects anyone who isn't staff (or isn't an admin, when required). */
export async function requireStaff(role?: "admin"): Promise<Staff> {
  const staff = await getStaff();
  if (staff === null) redirect("/admin/login");
  if (staff === "no-role") redirect("/admin/login?error=no-access");
  if (role === "admin" && staff.profile.role !== "admin") redirect("/admin?error=admins-only");
  return staff;
}

/** For server actions: same checks, but returns an error message instead of redirecting. */
export async function staffForAction(role?: "admin"): Promise<Staff | { error: string }> {
  const staff = await getStaff();
  if (staff === null || staff === "no-role") return { error: "Your session has ended. Please sign in again." };
  if (role === "admin" && staff.profile.role !== "admin") return { error: "Only admins can do this." };
  return staff;
}
