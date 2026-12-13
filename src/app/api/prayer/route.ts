import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { contactEmail, escapeHtml, layout, sendEmail } from "@/lib/email";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { site } from "@/data/site";

// A prayer request for the Prayer Wall. It appears only after a team member approves it.
const schema = z.object({
  name: z.string().trim().max(60).optional().default(""),
  body: z.string().trim().min(10, "Please write a little more (at least a sentence).").max(500, "Please keep it under 500 characters."),
  consent: z.literal(true, "Please confirm your request may be shown on the Prayer Wall."),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const d = parsed.data;
  const limited = await tooMany("prayer", 3, 10);
  if (limited) return limited;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  const name = d.name || "Anonymous";
  const { error } = await db.from("prayer_requests").insert({ name, body: d.body });
  if (error) {
    console.error("[prayer]", error);
    return fail("We couldn't save your prayer request. Please try again.", 500);
  }

  await sendEmail({
    to: [{ email: contactEmail, name: site.name }],
    subject: `[Website] New prayer request from ${name}`,
    html: layout(
      "A new prayer request is waiting for approval",
      `<p><strong>${escapeHtml(name)}</strong> asked:</p>
       <p style="white-space:pre-wrap">${escapeHtml(d.body)}</p>
       <p><a href="${site.url}/admin/prayer">Review it in the dashboard</a></p>`,
    ),
  });
  return ok();
}
