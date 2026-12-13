import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export type Registration = {
  id: string;
  created_at: string;
  event_slug: string;
  name: string;
  email: string;
  phone: string;
  church: string | null;
  source: string | null;
  region?: string | null;
  reminded_week_at?: string | null;
  reminded_day_at?: string | null;
  thanked_at?: string | null;
  newsletter_consent: boolean;
  status: "pending_payment" | "confirmed" | "cancelled";
};

export type RegFilters = { event?: string; status?: string; q?: string };

export const statusLabel: Record<Registration["status"], string> = {
  confirmed: "Confirmed",
  pending_payment: "Awaiting payment",
  cancelled: "Cancelled",
};

/** Shared by the registrations page and the CSV download so both show the same rows. */
export function queryRegistrations(supabase: SupabaseClient, f: RegFilters, limit = 5000) {
  let q = supabase.from("registrations").select("*", { count: "exact" }).order("created_at", { ascending: false }).limit(limit);
  if (f.event) q = q.eq("event_slug", f.event);
  if (f.status && f.status in statusLabel) q = q.eq("status", f.status);
  const term = (f.q ?? "").trim().replace(/[%,()*\\]/g, " ").slice(0, 80);
  if (term) q = q.or(`name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%,church.ilike.%${term}%`);
  return q;
}
