import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

type Actor = { id: string; name: string } | { user: { id: string }; profile: { full_name: string | null; email: string } };

/**
 * Adds a line to the dashboard's Activity log (Admin → Activity).
 * Most changes are recorded automatically by the database; this is for things it can't see:
 * sign-ins, downloads, team changes and newsletters sent. Never throws.
 */
export async function logActivity(actor: Actor, action: string, area: string, target?: string | null, details?: string | null) {
  const db = getSupabaseAdmin();
  if (!db) return;
  const who = "user" in actor ? { id: actor.user.id, name: actor.profile.full_name || actor.profile.email } : actor;
  try {
    await db.from("activity_log").insert({
      actor_id: who.id,
      actor_name: who.name,
      action,
      area,
      target: target?.slice(0, 140) ?? null,
      details: details?.slice(0, 300) ?? null,
    });
  } catch {
    // The log must never stop the real work.
  }
}
