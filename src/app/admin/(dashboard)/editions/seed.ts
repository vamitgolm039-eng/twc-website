import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { editions as starter } from "@/data/editions";
import { editionToRow } from "@/lib/content";

/** Copies the built-in editions (2023–2026) into the database once, so they can be edited. Never overwrites. */
export async function seedEditions(supabase: SupabaseClient) {
  const { count, error } = await supabase.from("editions").select("year", { count: "exact", head: true });
  if (error || (count ?? 0) > 0) return false;
  const { error: insErr } = await supabase.from("editions").upsert(starter.map(editionToRow), { onConflict: "year", ignoreDuplicates: true });
  if (insErr) console.error("[editions] seed:", insErr.message);
  return !insErr;
}
