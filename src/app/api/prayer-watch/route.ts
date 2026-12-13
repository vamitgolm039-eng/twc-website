import { z } from "zod";
import { revalidatePath } from "next/cache";
import { fail, notConfigured, ok, parseBody, tooMany } from "@/lib/api";
import { getNextEvent } from "@/lib/content";
import { publicName, SLOT_MINUTES, watchSlots } from "@/lib/prayer-watch";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

// Prayer watch: someone takes a 30-minute slot to pray before the convocation.
const schema = z.object({
  slot: z.iso.datetime({ message: "Please pick a time slot." }),
  name: z.string().trim().min(2, "Please enter your name.").max(40, "Please keep your name under 40 characters."),
});

export async function POST(req: Request) {
  const parsed = await parseBody(req, schema);
  if ("res" in parsed) return parsed.res;
  const { slot, name } = parsed.data;
  const limited = await tooMany("watch", 6, 10);
  if (limited) return limited;

  const ev = await getNextEvent();
  if (!ev?.startsAt) return fail("The prayer watch opens once the next convocation has a date.");
  // Only real slots for this event, and not ones that have already finished.
  const t = new Date(slot).getTime();
  const real = watchSlots(ev.startsAt).find((s) => new Date(s).getTime() === t);
  if (!real) return fail("That time slot isn't part of the prayer watch.");
  if (t + SLOT_MINUTES * 60 * 1000 < Date.now()) return fail("That slot has already passed. Please pick a later one.");

  const db = getSupabaseAdmin();
  if (!db) return notConfigured();
  const { error } = await db.from("prayer_watch").insert({ event_slug: ev.slug, slot_start: real, name });
  if (error) {
    if (error.code === "23505") return fail("You're already down for this slot. Thank you!");
    console.error("[prayer-watch]", error);
    return fail("We couldn't save that. Please try again.", 500);
  }
  revalidatePath("/prayer");
  return ok({ name: publicName(name) });
}
