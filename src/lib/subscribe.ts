import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { unblockInBrevo } from "@/lib/brevo-sync";

/** Adds a subscriber, or re-subscribes someone who unsubscribed earlier. Never duplicates an email. */
export async function subscribe(db: SupabaseClient, email: string, opts: { name?: string; source: string }) {
  const { data: existing, error: readErr } = await db.from("subscribers").select("id, unsubscribed_at").eq("email", email).maybeSingle();
  if (readErr) return readErr;
  if (existing) {
    if (!existing.unsubscribed_at) return null;
    const { error } = await db.from("subscribers").update({ unsubscribed_at: null }).eq("id", existing.id);
    if (!error) await unblockInBrevo(email);
    return error;
  }
  const { error } = await db.from("subscribers").insert({ email, name: opts.name ?? null, source: opts.source });
  return error?.code === "23505" ? null : error;
}
