import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { contactEmail, escapeHtml, layout, sendEmail } from "@/lib/email";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { site } from "@/data/site";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
  edition: z.string().trim().regex(/^(\d{4})?$/).optional().default(""),
  body: z.string().trim().min(20, "Please share a little more (at least a couple of sentences).").max(3000, "Please keep it under 3,000 characters."),
  consent: z.literal(true, "Please confirm we may share your testimony."),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const d = parsed.data;
  const limited = await tooMany("testimony", 3, 10, d.email);
  if (limited) return limited;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  const { error } = await db.from("testimonies").insert({
    name: d.name,
    email: d.email,
    edition_year: d.edition ? Number(d.edition) : null,
    body: d.body,
  });
  if (error) {
    console.error("[testimony]", error);
    return fail("We couldn't save your testimony. Please try again.", 500);
  }

  await sendEmail({
    to: [{ email: contactEmail, name: site.name }],
    replyTo: d.email,
    subject: `[Website] New testimony from ${d.name}`,
    html: layout(
      "A new testimony is waiting for approval",
      `<p><strong>${escapeHtml(d.name)}</strong>${d.edition ? ` (TWC ${escapeHtml(d.edition)})` : ""} shared:</p>
       <p style="white-space:pre-wrap">${escapeHtml(d.body)}</p>
       <p><a href="${site.url}/admin/testimonies">Review it in the dashboard</a></p>`,
    ),
  });
  return ok();
}
