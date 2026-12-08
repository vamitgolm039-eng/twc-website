"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/admin";
import { site } from "@/data/site";
import { getSupabaseServer, supabaseConfigured } from "@/lib/supabase/server";
import { staffForAction, twoStepRequired } from "@/lib/auth";
import { withinLimit } from "@/lib/rate-limit";
import { logActivity } from "@/lib/activity";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const slowDown = { error: "Too many attempts. For your security, please wait 15 minutes and try again." };

const notReady = { error: "The dashboard isn't connected to Supabase yet. Add the Supabase keys in Vercel first." };

const safeNext = (n: string) => (n.startsWith("/admin") && !n.startsWith("//") ? n : "/admin");

export async function signIn(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!supabaseConfigured()) return notReady;
  const parsed = z.object({ email: z.email(), password: z.string().min(1) }).safeParse({
    email: String(fd.get("email") ?? "").trim().toLowerCase(),
    password: String(fd.get("password") ?? ""),
  });
  if (!parsed.success) return { error: "Enter your email and password." };
  // 10 tries per 15 minutes per device and per account, so passwords can't be guessed.
  if (!(await withinLimit("login", 10, 15 * 60, parsed.data.email))) return slowDown;

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return { error: "That email and password don't match. Please try again." };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have dashboard access yet. Ask a TWC admin to add you under Team access." };
  }
  // Next: the 6-digit code from their authenticator app.
  const next = safeNext(String(fd.get("next") ?? ""));
  if (!twoStepRequired()) {
    const { data: p } = await supabase.from("profiles").select("full_name, email").eq("id", data.user.id).maybeSingle();
    await logActivity({ id: data.user.id, name: p?.full_name || p?.email || parsed.data.email }, "signed in", "Account");
    redirect(next);
  }
  redirect(`/admin/two-step?next=${encodeURIComponent(next)}`);
}

export async function sendReset(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!supabaseConfigured()) return notReady;
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!z.email().safeParse(email).success) return { error: "Enter a valid email address." };
  if (!(await withinLimit("reset", 3, 60 * 60, email))) return { error: "Too many reset requests. Please wait an hour, or ask a TWC admin for help." };
  const h = await headers();
  const origin = h.get("origin") ?? site.url;
  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(twoStepRequired() ? `/admin/two-step?next=${encodeURIComponent("/admin/account?reset=1")}` : "/admin/account?reset=1")}`,
  });
  if (error && error.status === 429) return { error: "Too many requests. Please wait a few minutes and try again." };
  // Same message whether or not the account exists, so the form can't be used to check emails.
  return { ok: "If that email belongs to a TWC team account, a reset link is on its way. Open it on this device." };
}

export async function updatePassword(_: ActionState, fd: FormData): Promise<ActionState> {
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 10) return { error: "Use at least 10 characters." };
  if (password !== confirm) return { error: "The two passwords don't match." };
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  const supabase = staff.supabase;
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message.includes("different") ? "Choose a password you haven't used before." : "We couldn't change your password. Sign out, sign in again and retry." };
  return { ok: "Your password has been changed." };
}

export async function signOut() {
  const supabase = await getSupabaseServer();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** "I have a new phone": removes your authenticator app so you can scan a new QR code straight away. */
export async function resetMyTwoStep() {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  const db = getSupabaseAdmin();
  if (db) {
    const { data } = await db.auth.admin.mfa.listFactors({ userId: staff.user.id });
    for (const f of data?.factors ?? []) await db.auth.admin.mfa.deleteFactor({ userId: staff.user.id, id: f.id });
    await logActivity(staff, "moved two-step login to a new phone", "Account");
  }
  redirect("/admin/two-step?next=/admin/account");
}
