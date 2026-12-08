import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { subscribe } from "@/lib/subscribe";

// Subscribers live in Supabase; newsletters are written and sent from Admin > Newsletter (through Brevo).
const schema = z.object({
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const limited = await tooMany("newsletter", 5, 10, parsed.data.email);
  if (limited) return limited;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  const error = await subscribe(db, parsed.data.email, { source: "website" });
  if (error) {
    console.error("[newsletter]", error);
    return fail("We couldn't subscribe you right now. Please try again.", 500);
  }
  return ok();
}
