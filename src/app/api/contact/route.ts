import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { contactEmail, escapeHtml, layout, sendEmail } from "@/lib/email";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
  phone: z.string().trim().max(30).optional().default(""),
  subject: z.string().trim().max(80).optional().default("General enquiry"),
  message: z.string().trim().min(5, "Please write a message.").max(5000),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const d = parsed.data;
  // Partnership enquiries (cash or in kind, from the partners page) must include a phone number.
  if (d.subject.startsWith("Partnership") && d.phone.replace(/\D/g, "").length < 7) {
    return fail("Please enter a phone number so the partnership team can call you.");
  }
  const limited = await tooMany("contact", 5, 10, d.email);
  if (limited) return limited;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  const { error } = await db.from("inbox").insert({
    kind: d.subject.toLowerCase().startsWith("feedback") ? "feedback" : "contact",
    name: d.name,
    email: d.email,
    phone: d.phone || null,
    subject: d.subject,
    message: d.message,
  });
  if (error) {
    console.error("[contact]", error);
    return fail("We couldn't send your message. Please try again.", 500);
  }

  await sendEmail({
    to: [{ email: contactEmail, name: "The Worship Convocation" }],
    replyTo: d.email,
    subject: `[Website] ${d.subject}: ${d.name}`,
    html: layout(
      `New message: ${escapeHtml(d.subject)}`,
      `<p><strong>From:</strong> ${escapeHtml(d.name)} &lt;${escapeHtml(d.email)}&gt;${d.phone ? `<br><strong>Phone:</strong> ${escapeHtml(d.phone)}` : ""}</p>
       <p style="white-space:pre-wrap">${escapeHtml(d.message)}</p>
       <p style="color:#64748b;font-size:13px">Reply to this email to answer ${escapeHtml(d.name)} directly.</p>`,
    ),
  });

  return ok();
}
