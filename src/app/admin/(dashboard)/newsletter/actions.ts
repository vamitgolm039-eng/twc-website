"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { str, type ActionState } from "@/lib/admin";
import { staffForAction } from "@/lib/auth";
import { sendNewsletter, sendTest, type Newsletter } from "@/lib/newsletter";
import { syncBrevoUnsubscribes } from "@/lib/brevo-sync";
import { logActivity } from "@/lib/activity";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const schema = z.object({
  subject: z.string().min(3, "Add a subject line.").max(150, "Keep the subject under 150 characters."),
  preheader: z.string().max(150),
  body: z.string().min(10, "Write the message.").max(20000),
  button_label: z.string().max(40),
  button_url: z.string().max(500),
});

function read(fd: FormData) {
  const parsed = schema.safeParse({
    subject: str(fd, "subject"),
    preheader: str(fd, "preheader"),
    body: str(fd, "body"),
    button_label: str(fd, "button_label"),
    button_url: str(fd, "button_url"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };
  const d = parsed.data;
  if (d.button_url && !/^https:\/\/[^\s"<>]+$/.test(d.button_url)) return { error: "The button link must be a full address starting with https://" };
  if (!!d.button_label !== !!d.button_url) return { error: "Fill in both the button text and its link, or leave both empty." };
  return { row: { ...d, preheader: d.preheader || null, button_label: d.button_label || null, button_url: d.button_url || null } };
}

export async function saveDraft(id: string | null, _: ActionState, fd: FormData): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  const r = read(fd);
  if ("error" in r) return { error: r.error };
  if (id) {
    const { error } = await staff.supabase.from("newsletters").update(r.row).eq("id", id).eq("status", "draft");
    if (error) return { error: `Couldn't save: ${error.message}` };
    revalidatePath(`/admin/newsletter/${id}`);
    return { ok: "Draft saved. Check the preview below." };
  }
  const { data, error } = await staff.supabase.from("newsletters").insert({ ...r.row, created_by: staff.user.id }).select("id").single();
  if (error) return { error: `Couldn't save: ${error.message}` };
  redirect(`/admin/newsletter/${data.id}`);
}

export async function sendTestEmail(id: string): Promise<ActionState> {
  const staff = await staffForAction();
  if ("error" in staff) return staff;
  const { data } = await staff.supabase.from("newsletters").select("*").eq("id", id).maybeSingle();
  if (!data) return { error: "Draft not found." };
  try {
    await sendTest(data as Newsletter, staff.profile.email);
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Couldn't send the test." };
  }
  return { ok: `Test sent to ${staff.profile.email}. Check your inbox (and spam folder).` };
}

export async function sendToAll(id: string): Promise<ActionState> {
  const staff = await staffForAction("admin");
  if ("error" in staff) return staff;
  const db = getSupabaseAdmin();
  if (!db) return { error: "SUPABASE_SERVICE_ROLE_KEY is missing in Vercel (Settings → Environment Variables)." };
  if (!process.env.BREVO_API_KEY) return { error: "BREVO_API_KEY is missing in Vercel (Settings → Environment Variables)." };

  // Claim the draft first, so pressing the button twice can never send twice.
  const { data: claimed } = await db.from("newsletters").update({ status: "sending" }).eq("id", id).eq("status", "draft").select("*").maybeSingle();
  if (!claimed) return { error: "This email has already been sent (or is sending)." };

  await syncBrevoUnsubscribes();
  const { data: subs, error: subErr } = await db
    .from("subscribers")
    .select("email, name, unsubscribe_token")
    .is("unsubscribed_at", null)
    .limit(50000);
  if (subErr || !subs?.length) {
    await db.from("newsletters").update({ status: "draft" }).eq("id", id);
    return { error: subErr ? `Couldn't load subscribers: ${subErr.message}` : "There are no subscribers yet." };
  }

  let result: { sent: number; errors: string[] };
  try {
    result = await sendNewsletter(claimed as Newsletter, subs.map((s) => ({ email: s.email, name: s.name, token: s.unsubscribe_token })));
  } catch (e) {
    result = { sent: 0, errors: [e instanceof Error ? e.message : "Unknown error"] };
  }
  await db
    .from("newsletters")
    .update({
      status: result.sent > 0 ? "sent" : "failed",
      sent_at: new Date().toISOString(),
      sent_by_name: staff.profile.full_name || staff.profile.email,
      recipients: result.sent,
      error: result.errors.length ? result.errors.join(" | ").slice(0, 1000) : null,
    })
    .eq("id", id);
  await logActivity(staff, result.sent > 0 ? "sent" : "tried to send", "Newsletter", (claimed as Newsletter).subject, `${result.sent} recipient${result.sent === 1 ? "" : "s"}`);
  revalidatePath("/admin/newsletter");
  revalidatePath(`/admin/newsletter/${id}`);
  if (result.sent === 0) return { error: `Brevo didn't accept the email: ${result.errors[0] ?? "unknown error"}` };
  return { ok: `Sent to ${result.sent} subscriber${result.sent === 1 ? "" : "s"}.${result.errors.length ? " Some batches failed; see the note below." : ""}` };
}

export async function retryAsDraft(fd: FormData) {
  const staff = await staffForAction();
  if ("error" in staff) redirect("/admin/login");
  const id = String(fd.get("id"));
  await staff.supabase.from("newsletters").update({ status: "draft", error: null }).eq("id", id).eq("status", "failed");
  redirect(`/admin/newsletter/${id}`);
}

export async function deleteDraft(fd: FormData) {
  const staff = await staffForAction("admin");
  if ("error" in staff) redirect("/admin?error=admins-only");
  await staff.supabase.from("newsletters").delete().eq("id", String(fd.get("id"))).in("status", ["draft", "failed"]);
  redirect("/admin/newsletter?msg=deleted");
}
