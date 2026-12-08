import "server-only";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getSupabaseServer, supabaseConfigured } from "@/lib/supabase/server";

export type Role = "admin" | "editor";
export type Profile = { id: string; email: string; full_name: string | null; role: Role };
export type Staff = { supabase: SupabaseClient; user: User; profile: Profile };

/**
 * Two-step login state for the signed-in person:
 *   "setup"  = they haven't connected an authenticator app yet,
 *   "verify" = they signed in with their password but haven't entered today's 6-digit code,
 *   "ok"     = fully signed in.
 */
export type TwoStep = "setup" | "verify" | "ok";

/**
 * Two-step login is built but switched off until TWC decides to use it.
 * To switch it on: Vercel → Settings → Environment Variables → REQUIRE_TWO_STEP = true, redeploy,
 * then run supabase/06_two_step.sql.
 */
export const twoStepRequired = () => process.env.REQUIRE_TWO_STEP === "true";

/** Who is signed in, their staff profile, and whether they've passed two-step login. */
export async function loadSession(): Promise<
  { state: "signed-out" } | { state: "no-role"; supabase: SupabaseClient } | { state: "staff"; staff: Staff; twoStep: TwoStep }
> {
  if (!supabaseConfigured()) return { state: "signed-out" };
  const supabase = await getSupabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { state: "signed-out" };
  const { data: profile } = await supabase.from("profiles").select("id, email, full_name, role").eq("id", data.user.id).maybeSingle();
  if (!profile) return { state: "no-role", supabase };

  const hasApp = (data.user.factors ?? []).some((f) => f.factor_type === "totp" && f.status === "verified");
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const twoStep: TwoStep = !twoStepRequired() ? "ok" : !hasApp ? "setup" : aal?.currentLevel === "aal2" ? "ok" : "verify";
  return { state: "staff", staff: { supabase, user: data.user, profile: profile as Profile }, twoStep };
}

/** The fully signed-in staff member (password AND two-step code), or null / "no-role". */
export async function getStaff(): Promise<Staff | null | "no-role"> {
  const s = await loadSession();
  if (s.state === "signed-out") return null;
  if (s.state === "no-role") return "no-role";
  return s.twoStep === "ok" ? s.staff : null;
}

/** For admin pages: redirects anyone who isn't fully signed-in staff (or isn't an admin, when required). */
export async function requireStaff(role?: "admin"): Promise<Staff> {
  const s = await loadSession();
  if (s.state === "signed-out") redirect("/admin/login");
  if (s.state === "no-role") redirect("/admin/login?error=no-access");
  if (s.twoStep !== "ok") redirect("/admin/two-step");
  if (role === "admin" && s.staff.profile.role !== "admin") redirect("/admin?error=admins-only");
  return s.staff;
}

/** For server actions: same checks, but returns an error message instead of redirecting. */
export async function staffForAction(role?: "admin"): Promise<Staff | { error: string }> {
  const s = await loadSession();
  if (s.state !== "staff") return { error: "Your session has ended. Please sign in again." };
  if (s.twoStep !== "ok") return { error: "Please enter your two-step code first: reload the page." };
  if (role === "admin" && s.staff.profile.role !== "admin") return { error: "Only admins can do this." };
  return s.staff;
}
