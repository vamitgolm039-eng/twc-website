"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { ActionState } from "@/lib/admin";
import { site } from "@/data/site";
import { getSupabaseServer, supabaseConfigured } from "@/lib/supabase/server";

const notReady = { error: "The dashboard isn't connected to Supabase yet. Add the Supabase keys in Netlify first." };

const safeNext = (n: string) => (n.startsWith("/admin") && !n.startsWith("//") ? n : "/admin");

export async function signIn(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!supabaseConfigured()) return notReady;
  const parsed = z.object({ email: z.email(), password: z.string().min(1) }).safeParse({
    email: String(fd.get("email") ?? "").trim().toLowerCase(),
    password: String(fd.get("password") ?? ""),
  });
  if (!parsed.success) return { error: "Enter your email and password." };

  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) return { error: "That email and password don't match. Please try again." };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (!profile) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have dashboard access yet. Ask a TWC admin to add you under Team access." };
  }
  redirect(safeNext(String(fd.get("next") ?? "")));
}

export async function sendReset(_: ActionState, fd: FormData): Promise<ActionState> {
  if (!supabaseConfigured()) return notReady;
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!z.email().safeParse(email).success) return { error: "Enter a valid email address." };
  const h = await headers();
  const origin = h.get("origin") ?? site.url;
  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/admin/account?reset=1")}`,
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
  const supabase = await getSupabaseServer();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message.includes("different") ? "Choose a password you haven't used before." : "We couldn't change your password. Sign out, sign in again and retry." };
  return { ok: "Your password has been changed." };
}

export async function signOut() {
  const supabase = await getSupabaseServer();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
