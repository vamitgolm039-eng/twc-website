import { z } from "zod";
import { fail, notConfigured, ok, parseBody } from "@/lib/api";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

// Phase 6 adds syncing to a Brevo contact list. For now subscribers are stored in Supabase.
const schema = z.object({
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  const { error } = await db
    .from("subscribers")
    .upsert({ email: parsed.data.email, source: "website" }, { onConflict: "email", ignoreDuplicates: true });
  if (error) {
    console.error("[newsletter]", error);
    return fail("We couldn't subscribe you right now. Please try again.", 500);
  }
  return ok();
}
