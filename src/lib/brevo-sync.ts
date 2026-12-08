import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const API = "https://api.brevo.com/v3/smtp/blockedContacts";

type Blocked = { email: string; blockedAt: string; reason?: { code?: string } };

/**
 * People can unsubscribe with Gmail's own "Unsubscribe" button (or mark an email as spam).
 * That goes to Brevo, not to the website, so we copy Brevo's blocked list into our subscribers table.
 * Safe to call often; does nothing if Brevo or Supabase isn't configured. Returns how many were newly marked.
 */
let lastSync = 0;

export async function syncBrevoUnsubscribes(): Promise<number> {
  const key = process.env.BREVO_API_KEY;
  const db = getSupabaseAdmin();
  if (!key || !db) return 0;
  // Several dashboard tabs refresh every 20 seconds; asking Brevo more than every 10 seconds adds nothing.
  if (Date.now() - lastSync < 10_000) return 0;
  lastSync = Date.now();

  const blocked: Blocked[] = [];
  try {
    for (let offset = 0; offset < 5000; offset += 100) {
      const res = await fetch(`${API}?limit=100&offset=${offset}`, {
        headers: { "api-key": key, accept: "application/json" },
        cache: "no-store",
      });
      if (!res.ok) break;
      const page = ((await res.json()) as { contacts?: Blocked[] }).contacts ?? [];
      blocked.push(...page);
      if (page.length < 100) break;
    }
  } catch {
    return 0;
  }
  if (!blocked.length) return 0;

  let marked = 0;
  for (const b of blocked) {
    const { data } = await db
      .from("subscribers")
      .update({ unsubscribed_at: new Date(b.blockedAt).toISOString() })
      .eq("email", b.email.toLowerCase())
      .is("unsubscribed_at", null)
      .lte("created_at", new Date(b.blockedAt).toISOString()) // only people who were already subscribed when Brevo blocked them
      .select("id");
    marked += data?.length ?? 0;
  }
  return marked;
}

/** When someone signs up again on the website, take them off Brevo's blocked list so they receive emails. */
export async function unblockInBrevo(email: string) {
  const key = process.env.BREVO_API_KEY;
  if (!key) return;
  try {
    await fetch(`${API}/${encodeURIComponent(email)}`, { method: "DELETE", headers: { "api-key": key, accept: "application/json" } });
  } catch {
    // Not critical: Brevo will simply skip them until unblocked in its dashboard.
  }
}
