import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/** The visitor's IP address as Vercel reports it. */
async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

// Only a fingerprint of the IP or email is stored, never the address itself.
const fingerprint = (s: string) => createHash("sha256").update(`twc-limit:${s.toLowerCase()}`).digest("hex").slice(0, 32);

/**
 * Counts one attempt and says whether it's allowed: at most `max` attempts per `windowSeconds`
 * for this visitor (and, if given, for this email address).
 * If the limiter itself is unavailable, it lets the request through rather than blocking real people.
 */
export async function withinLimit(bucket: string, max: number, windowSeconds: number, email?: string): Promise<boolean> {
  const db = getSupabaseAdmin();
  if (!db) return true;
  const keys = [`${bucket}:ip:${fingerprint(await clientIp())}`];
  if (email) keys.push(`${bucket}:email:${fingerprint(email)}`);
  for (const key of keys) {
    const { data, error } = await db.rpc("rate_limit_hit", { p_key: key, p_max: max, p_window: windowSeconds });
    if (error) return true;
    if (data === false) return false;
  }
  return true;
}
