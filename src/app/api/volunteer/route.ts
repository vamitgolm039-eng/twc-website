import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { contactEmail, escapeHtml, layout, sendEmail } from "@/lib/email";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { site, team } from "@/data/site";

const unitNames = team.map((t) => t.name);

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
  phone: z.string().trim().min(7, "Please enter a valid phone number.").max(30),
  church: z.string().trim().min(2, "Please enter the church you attend.").max(160),
  units: z.array(z.string()).optional().default([]),
  experience: z.string().trim().max(2000).optional().default(""),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const d = parsed.data;
  const limited = await tooMany("volunteer", 3, 10, d.email);
  if (limited) return limited;
  const units = d.units.filter((u) => unitNames.includes(u));
  if (units.length === 0) return fail("Please choose at least one team you'd like to serve in.");

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  const { error } = await db.from("inbox").insert({
    kind: "volunteer",
    name: d.name,
    email: d.email,
    phone: d.phone,
    subject: `Volunteer: ${units.join(", ")}`,
    message: d.experience || null,
    data: { units, church: d.church || null },
  });
  if (error) {
    console.error("[volunteer]", error);
    return fail("We couldn't save your sign-up. Please try again.", 500);
  }

  await Promise.all([
    sendEmail({
      to: [{ email: contactEmail, name: site.name }],
      replyTo: d.email,
      subject: `[Website] New volunteer: ${d.name}`,
      html: layout(
        "A new volunteer signed up",
        `<p><strong>${escapeHtml(d.name)}</strong> &lt;${escapeHtml(d.email)}&gt;<br>Phone: ${escapeHtml(d.phone)}${d.church ? `<br>Church: ${escapeHtml(d.church)}` : ""}</p>
         <p><strong>Wants to serve in:</strong> ${escapeHtml(units.join(", "))}</p>
         ${d.experience ? `<p style="white-space:pre-wrap">${escapeHtml(d.experience)}</p>` : ""}
         <p><a href="${site.url}/admin/inbox?kind=volunteer">See all volunteers</a></p>`,
      ),
    }),
    sendEmail({
      to: [{ email: d.email, name: d.name }],
      subject: "Thank you for volunteering with The Worship Convocation",
      html: layout(
        "Thank you for offering to serve!",
        `<p>Hi ${escapeHtml(d.name.split(" ")[0])},</p>
         <p>Thank you for signing up to serve with <strong>${escapeHtml(units.join(", "))}</strong>. Someone from the team will contact you before the next convocation.</p>
         <p>"Whatever you do, work at it with all your heart, as working for the Lord." (Colossians 3:23)</p>
         <p>In His presence,<br>The Worship Convocation team</p>`,
      ),
    }),
  ]);
  return ok();
}
