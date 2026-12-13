import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { site } from "@/data/site";
import { contactEmail, escapeHtml, layout, sendEmail } from "@/lib/email";
import { ANON_EMAIL } from "@/lib/feedback";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

// "How was your night?" feedback after a convocation. Saved to the admin Inbox (Feedback tab). Name and email are optional.
const rating = z.enum(["", "1", "2", "3", "4", "5"]).optional().default("");
const schema = z.object({
  edition: z.string().trim().max(60).optional().default(""),
  overall: z.enum(["1", "2", "3", "4", "5"], "Please give the night an overall rating."),
  worship: rating,
  word: rating,
  organisation: rating,
  again: z.enum(["", "Yes", "Maybe", "No"]).optional().default(""),
  best: z.string().trim().max(1500).optional().default(""),
  improve: z.string().trim().max(1500).optional().default(""),
  name: z.string().trim().max(80).optional().default(""),
  email: z.union([z.literal(""), z.email("Please enter a valid email address, or leave it empty.")]).optional().default(""),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const d = parsed.data;
  const limited = await tooMany("feedback", 3, 10);
  if (limited) return limited;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  const stars = (r: string) => (r ? `${"★".repeat(Number(r))}${"☆".repeat(5 - Number(r))} (${r}/5)` : "not rated");
  const message = [
    `Overall: ${stars(d.overall)}`,
    `Worship: ${stars(d.worship)}`,
    `The Word: ${stars(d.word)}`,
    `Organisation & venue: ${stars(d.organisation)}`,
    d.again && `Would come again: ${d.again}`,
    d.best && `\nWhat touched them most:\n${d.best}`,
    d.improve && `\nWhat we could do better:\n${d.improve}`,
  ]
    .filter(Boolean)
    .join("\n");

  const { error } = await db.from("inbox").insert({
    kind: "feedback",
    name: d.name || "Anonymous",
    email: d.email || ANON_EMAIL,
    subject: `Feedback${d.edition ? `: ${d.edition}` : ""} · ${d.overall}/5`,
    message,
    data: { edition: d.edition, overall: Number(d.overall), worship: Number(d.worship) || null, word: Number(d.word) || null, organisation: Number(d.organisation) || null, again: d.again || null },
  });
  if (error) {
    console.error("[feedback]", error);
    return fail("We couldn't send your feedback. Please try again.", 500);
  }

  await sendEmail({
    to: [{ email: contactEmail, name: site.name }],
    ...(d.email ? { replyTo: d.email } : {}),
    subject: `[Website] Feedback${d.edition ? ` on ${d.edition}` : ""}: ${d.overall}/5`,
    html: layout("New feedback", `<p><strong>${escapeHtml(d.name || "Anonymous")}</strong> wrote:</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p><p><a href="${site.url}/admin/inbox?kind=feedback">See all feedback</a></p>`),
  });
  return ok();
}
