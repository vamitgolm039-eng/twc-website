import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { contactEmail, escapeHtml, layout, sendEmail } from "@/lib/email";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { site } from "@/data/site";
import { TESTIMONY_BUCKET } from "@/lib/testimony-media";
import { UPLOAD_LIMITS, UPLOAD_PATH, type UploadKind } from "@/lib/testimony-upload";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80),
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
  edition: z.string().trim().regex(/^(\d{4})?$/).optional().default(""),
  body: z.string().trim().max(3000, "Please keep it under 3,000 characters.").optional().default(""),
  upload: z.string().regex(UPLOAD_PATH, "Please attach your recording again.").optional(), // audio or video recorded on the page
  video: z
    .string()
    .trim()
    .max(300)
    .optional()
    .default("")
    .refine((v) => !v || /^https:\/\/[^\s]+$/.test(v), "Please paste the full video link, starting with https://"),
  consent: z.literal(true, "Please confirm we may share your testimony."),
}).refine((d) => d.upload || d.body.length >= 20, "Please share a little more (at least a couple of sentences).");

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const d = parsed.data;
  const limited = await tooMany("testimony", 3, 10, d.email);
  if (limited) return limited;

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  if (d.upload) {
    // Only accept a recording that really arrived in our storage.
    const [kind, name] = d.upload.split("/") as [UploadKind, string];
    const { data: found } = await db.storage.from(TESTIMONY_BUCKET).list(kind, { search: name, limit: 1 });
    const size = found?.[0]?.name === name ? Number(found[0].metadata?.size ?? 0) : 0;
    if (!size || size > UPLOAD_LIMITS[kind].mb * 1024 * 1024) return fail("Your recording didn't arrive. Please attach it again.");
  }

  const row = { name: d.name, email: d.email, edition_year: d.edition ? Number(d.edition) : null, body: d.body };
  let { error } = await db.from("testimonies").insert({ ...row, video_url: d.upload ? `upload:${d.upload}` : d.video || null });
  // Before supabase/08_engagement.sql is run there is no video_url column: save without it.
  if (error && !d.upload && (error.code === "PGRST204" || error.code === "42703")) ({ error } = await db.from("testimonies").insert(row));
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
       ${d.upload ? `<p>They sent ${d.upload.startsWith("audio") ? "an audio" : "a video"} recording. You can play it in the dashboard.</p>` : ""}
       ${d.video ? `<p>Video: <a href="${escapeHtml(d.video)}">${escapeHtml(d.video)}</a></p>` : ""}
       <p><a href="${site.url}/admin/testimonies">Review it in the dashboard</a></p>`,
    ),
  });
  return ok();
}
