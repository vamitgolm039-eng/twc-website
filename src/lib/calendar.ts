import type { EventItem } from "@/data/events";
import { site } from "@/data/site";

// Calendar helpers for "Add to my calendar". Times are UTC (Ghana is UTC+0 all year).
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function eventTimes(ev: EventItem) {
  const start = new Date(ev.startsAt!);
  const end = ev.endsAt ? new Date(ev.endsAt) : new Date(start.getTime() + 9 * 3600 * 1000); // all night: 8 PM to 5 AM
  return { start, end };
}

export function googleCalendarUrl(ev: EventItem) {
  const { start, end } = eventTimes(ev);
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: ev.title,
    dates: `${stamp(start)}/${stamp(end)}`,
    details: `${ev.description}\n\nFree entry. Register: ${site.url}/events`,
    location: ev.venue,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export function icsFile(ev: EventItem) {
  const { start, end } = eventTimes(ev);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Worship Convocation//Website//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${ev.slug}@theworshipconvocation`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(ev.title)}`,
    `DESCRIPTION:${esc(`${ev.description}\n\nFree entry. Register: ${site.url}/events`)}`,
    `LOCATION:${esc(ev.venue)}`,
    `URL:${site.url}/events`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc(`${ev.title} is tomorrow`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
