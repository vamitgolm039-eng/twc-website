import { icsFile } from "@/lib/calendar";
import { getNextEvent } from "@/lib/content";

// /next-convocation.ics: the next convocation as a calendar file (iPhone, Outlook, Samsung...), with a reminder the day before.
export const revalidate = 600;

export async function GET() {
  const ev = await getNextEvent();
  if (!ev?.startsAt) return new Response("The next convocation's date hasn't been announced yet.", { status: 404 });
  return new Response(icsFile(ev), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${ev.slug}.ics"`,
    },
  });
}
