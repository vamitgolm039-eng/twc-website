import type { EventItem } from "@/data/events";
import { googleCalendarUrl } from "@/lib/calendar";

/** "Add to my calendar": Google Calendar, or a calendar file for iPhone, Outlook and other phones. */
export function AddToCalendar({ ev, tone = "light" }: { ev: EventItem; tone?: "light" | "dark" }) {
  if (!ev.startsAt) return null;
  const btn = tone === "dark" ? "btn-outline" : "btn-ghost";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className={`font-display text-sm font-bold ${tone === "dark" ? "text-white/80" : "text-navy-950"}`}>Add to my calendar:</span>
      <a href={googleCalendarUrl(ev)} target="_blank" rel="noopener noreferrer" className={`${btn} min-h-10 px-4! py-2! text-sm`}>
        Google
      </a>
      <a href="/next-convocation.ics" className={`${btn} min-h-10 px-4! py-2! text-sm`}>
        iPhone / Outlook / other
      </a>
    </div>
  );
}
