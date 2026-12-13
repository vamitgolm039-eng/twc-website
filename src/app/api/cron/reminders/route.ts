import { NextResponse } from "next/server";
import { getNextEvent } from "@/lib/content";
import { sendEmail } from "@/lib/email";
import { DAILY_REMINDER_CAP, dueReminder, reminderEmail } from "@/lib/reminders";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

// Runs every morning at 7 AM (see vercel.json). Vercel calls it with the CRON_SECRET; nobody else can.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Row = { id: string; name: string; email: string };

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  }

  const ev = await getNextEvent();
  const kind = ev ? dueReminder(ev) : null;
  if (!ev || !kind) return NextResponse.json({ sent: 0, reason: "No reminder due today" });

  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Database not configured" }, { status: 500 });

  // The day reminder replaces the week one for anyone who hasn't had either.
  const col = kind === "week" ? "reminded_week_at" : "reminded_day_at";
  const { data, error } = await db
    .from("registrations")
    .select("id, name, email")
    .eq("event_slug", ev.slug)
    .eq("status", "confirmed")
    .is(col, null)
    .order("created_at", { ascending: true })
    .limit(DAILY_REMINDER_CAP);
  if (error) {
    console.error("[reminders]", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data ?? []) as Row[];
  const sentIds: string[] = [];
  // Ten at a time keeps it quick without overloading the email service.
  for (let i = 0; i < rows.length; i += 10) {
    const batch = rows.slice(i, i + 10);
    const results = await Promise.all(
      batch.map((r) => {
        const { subject, html } = reminderEmail(kind, ev, r.name);
        return sendEmail({ to: [{ email: r.email, name: r.name }], subject, html });
      }),
    );
    batch.forEach((r, j) => results[j] && sentIds.push(r.id));
  }

  if (sentIds.length) {
    const now = new Date().toISOString();
    if (kind === "day") {
      await db.from("registrations").update({ reminded_day_at: now }).in("id", sentIds);
      // Count the day reminder as the week one too, without overwriting a real week date.
      await db.from("registrations").update({ reminded_week_at: now }).in("id", sentIds).is("reminded_week_at", null);
    } else {
      await db.from("registrations").update({ reminded_week_at: now }).in("id", sentIds);
    }
  }

  const failed = rows.length - sentIds.length;
  console.log(`[reminders] ${kind}: sent ${sentIds.length}, failed ${failed}, event ${ev.slug}`);
  return NextResponse.json({ kind, event: ev.slug, sent: sentIds.length, failed, more: rows.length === DAILY_REMINDER_CAP });
}
