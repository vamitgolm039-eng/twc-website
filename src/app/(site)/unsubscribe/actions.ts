"use server";

import { redirect } from "next/navigation";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function unsubscribe(fd: FormData) {
  const token = String(fd.get("t") ?? "");
  const db = getSupabaseAdmin();
  if (!db || !UUID.test(token)) redirect("/unsubscribe");
  await db.from("subscribers").update({ unsubscribed_at: new Date().toISOString() }).eq("unsubscribe_token", token).is("unsubscribed_at", null);
  redirect(`/unsubscribe?t=${token}&done=1`);
}
