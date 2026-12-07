import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { gallery as starter } from "@/data/gallery";
import { galleryToRow } from "@/lib/content";

/** Copies the built-in gallery into the database once, so it can be managed. Never overwrites. */
export async function seedGallery(supabase: SupabaseClient) {
  const { count, error } = await supabase.from("gallery_items").select("id", { count: "exact", head: true });
  if (error || (count ?? 0) > 0) return false;
  const { error: insErr } = await supabase.from("gallery_items").insert(starter.map((g, i) => galleryToRow(g, (i + 1) * 10)));
  if (insErr) console.error("[gallery] seed:", insErr.message);
  return !insErr;
}

/** Tags the gallery can use: every edition year, plus "journey" and "outreach". */
export async function galleryTagOptions(supabase: SupabaseClient) {
  const { data } = await supabase.from("editions").select("year, theme").order("year", { ascending: false });
  const years = (data ?? []) as { year: number; theme: string }[];
  return [
    ...years.map((e) => ({ id: String(e.year), label: `${e.year} · ${e.theme}` })),
    { id: "journey", label: "2023–2025 · The journey" },
    { id: "outreach", label: "Outreach" },
  ];
}
