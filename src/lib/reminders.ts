import "server-only";
import type { EventItem } from "@/data/events";
import { site } from "@/data/site";
import { googleCalendarUrl } from "@/lib/calendar";
import { escapeHtml, layout } from "@/lib/email";

export type ReminderKind = "week" | "day";

/** Brevo's free plan allows 300 emails a day: keep room for registration and contact emails. */
export const DAILY_REMINDER_CAP = 250;

const HOUR = 3600 * 1000;

/**
 * Which reminder is due, given how far away the event is. The job runs every morning at 7 AM.
 * "week": from 7 days to 2 days before (several mornings, so a big list is spread out).
 * "day": the morning before and the morning of the event (catches anyone who registered late).
 */
export function dueReminder(ev: EventItem, now = new Date()): ReminderKind | null {
  if (!ev.startsAt) return null;
  const hours = (new Date(ev.startsAt).getTime() - now.getTime()) / HOUR;
  if (hours <= 0) return null;
  if (hours <= 40) return "day";
  if (hours <= 7 * 24 + 14) return "week";
  return null;
}

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "Africa/Accra" }).format(new Date(iso));

export function reminderEmail(kind: ReminderKind, ev: EventItem, name: string, now = new Date()) {
  const first = escapeHtml(name.trim().split(/\s+/)[0] || "friend");
  const date = fmt(ev.startsAt!, { dateStyle: "full" });
  const sameDay = fmt(ev.startsAt!, { dateStyle: "short" }) === fmt(now.toISOString(), { dateStyle: "short" });
  const when = kind === "week" ? `on ${date}` : sameDay ? "tonight" : "tomorrow";
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venueMapQuery || ev.venue)}`;

  const subject = kind === "week" ? `One week to go: ${ev.title}` : `See you ${when}! ${ev.title}`;
  const heading = kind === "week" ? "One week to go!" : `See you ${when}!`;
  const intro =
    kind === "week"
      ? `<p>Hi ${first},</p><p><strong>${escapeHtml(ev.title)}</strong> is one week away, ${escapeHtml(date)}. We're praying for you and can't wait to worship together.</p>`
      : `<p>Hi ${first},</p><p>This is your reminder that <strong>${escapeHtml(ev.title)}</strong> is <strong>${when}</strong>. Come expectant!</p>`;
  const tips =
    kind === "day"
      ? `<p><strong>For the night:</strong> it runs till dawn, so bring a bottle of water, a light jacket, your Bible and a notebook. Come early to get a good seat.</p>`
      : `<p>Who will you bring? <a href="${site.url}/invite">Make an invitation card</a> and share it on your status.</p>
         <p><strong>Pray with us before the night:</strong> take a half-hour on the <a href="${site.url}/prayer#watch">prayer watch</a>, so the convocation is covered in prayer for the 24 hours before it starts.</p>`;

  const html = layout(
    heading,
    `${intro}
     <p><strong>When:</strong> ${escapeHtml(date)}<br><strong>Time:</strong> ${escapeHtml(ev.timeLabel)}<br><strong>Venue:</strong> ${escapeHtml(ev.venue)} · <a href="${escapeHtml(map)}">Get directions</a></p>
     ${tips}
     ${kind === "week" ? `<p><a href="${escapeHtml(googleCalendarUrl(ev))}">Add to Google Calendar</a> · <a href="${site.url}/next-convocation.ics">iPhone / Outlook</a></p>` : ""}
     <p>Questions? Reply to this email or chat with us on WhatsApp: <a href="https://wa.me/${site.whatsapp}">053 885 0032</a>.</p>
     <p>In His presence,<br>The Worship Convocation team</p>
     <p style="font-size:12px;color:#64748b">You're getting this because you registered for ${escapeHtml(ev.title)} on our website.</p>`,
  );
  return { subject, html };
}

/** The morning after: thank you, photos, feedback and testimonies. */
export function thankYouEmail(ev: EventItem, name: string) {
  const first = escapeHtml(name.trim().split(/\s+/)[0] || "friend");
  const subject = `Thank you for coming to ${ev.title}`;
  const html = layout(
    "Thank you for coming!",
    `<p>Hi ${first},</p>
     <p>Thank you for worshipping with us at <strong>${escapeHtml(ev.title)}</strong>. We pray that what God started in you last night keeps burning.</p>
     <p><strong>Two minutes to help us:</strong> <a href="${site.url}/feedback">tell us how the night was</a>. We read every answer.</p>
     <p><strong>Did God do something for you?</strong> <a href="${site.url}/testimonies#share">Share your testimony</a> and encourage someone else.</p>
     <p><strong>Got a photo from the night?</strong> Put a TWC frame on it with our <a href="${site.url}/invite#frame">“I was there” photo frame</a> and post it on your status. Photos and videos from the night will be on our <a href="${site.url}/gallery">gallery</a> soon.</p>
     <p>Keep the fire burning until the next one: <a href="${site.url}/prayer">pray with others on the Prayer Wall</a>.</p>
     <p>In His presence,<br>The Worship Convocation team</p>
     <p style="font-size:12px;color:#64748b">You're getting this because you registered for ${escapeHtml(ev.title)} on our website.</p>`,
  );
  return { subject, html };
}
