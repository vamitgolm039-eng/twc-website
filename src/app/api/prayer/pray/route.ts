import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

// "I prayed" on a Prayer Wall request: adds one to its counter.
const schema = z.object({ id: z.uuid() });

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const limited = await tooMany("pray", 40, 10);
  if (limited) return limited;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();
  const { data, error } = await db.rpc("pray_for", { request_id: parsed.data.id });
  if (error) {
    console.error("[pray]", error);
    return fail("Couldn't record that. Please try again.", 500);
  }
  return ok({ count: typeof data === "number" ? data : null });
}
