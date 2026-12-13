import { z } from "zod";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { escapeHtml, layout, sendEmail } from "@/lib/email";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { subscribe } from "@/lib/subscribe";
import { getEventBySlug } from "@/lib/content";
import { googleCalendarUrl } from "@/lib/calendar";
import { site } from "@/data/site";
import { regionChoices } from "@/data/regions";

const schema = z.object({
  eventSlug: z.string().min(1),
  name: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.email("Please enter a valid email address.").trim().toLowerCase(),
  phone: z.string().trim().min(7, "Please enter a valid phone number.").max(30),
  church: z.string().trim().max(160).optional().default(""),
  source: z.string().trim().max(60).optional().default(""),
  region: z.string().trim().max(40).optional().default("").refine((r) => !r || regionChoices.includes(r), "Please choose a region from the list."),
  newsletter: z.boolean().optional().default(false),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const d = parsed.data;
  const limited = await tooMany("register", 5, 10, d.email);
  if (limited) return limited;

  const ev = await getEventBySlug(d.eventSlug);
  if (!ev || !ev.registrationOpen) return fail("Registration for this event is closed.");
  if (ev.fee) return fail("This event requires payment. Online payment is coming soon.");

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();

  const row = {
    event_slug: d.eventSlug,
    name: d.name,
    email: d.email,
    phone: d.phone,
    church: d.church || null,
    source: d.source || null,
    newsletter_consent: d.newsletter,
    status: "confirmed",
  };
  let { error } = await db.from("registrations").insert({ ...row, region: d.region || null });
  // Before supabase/08_engagement.sql is run there is no region column: save without it.
  if (error && (error.code === "PGRST204" || error.code === "42703")) ({ error } = await db.from("registrations").insert(row));
  if (error) {
    if (error.code === "23505") return fail("You're already registered for this event with that email.");
    console.error("[register]", error);
    return fail("We couldn't save your registration. Please try again.", 500);
  }

  if (d.newsletter) {
    await subscribe(db, d.email, { name: d.name, source: "registration" });
  }

  const when = ev.startsAt
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "Africa/Accra" }).format(new Date(ev.startsAt))
    : "Date to be announced. We'll email you as soon as it is.";
  await sendEmail({
    to: [{ email: d.email, name: d.name }],
    subject: `You're registered: ${ev.title}`,
    html: layout(
      "You're registered!",
      `<p>Hi ${escapeHtml(d.name.split(" ")[0])},</p>
       <p>Thank you for registering for <strong>${escapeHtml(ev.title)}</strong>.</p>
       <p><strong>When:</strong> ${escapeHtml(when)}<br><strong>Time:</strong> ${escapeHtml(ev.timeLabel)}<br><strong>Venue:</strong> ${escapeHtml(ev.venue)}</p>
       ${ev.startsAt ? `<p><strong>Add it to your calendar:</strong> <a href="${escapeHtml(googleCalendarUrl(ev))}">Google Calendar</a> · <a href="${site.url}/next-convocation.ics">iPhone / Outlook</a></p>` : ""}
       <p>Entry is free. Come expectant, and bring a friend! <a href="${site.url}/invite">Make an invitation card</a> to share on your status.</p>
       <p>In His presence,<br>The Worship Convocation team</p>`,
    ),
  });

  return ok();
}
