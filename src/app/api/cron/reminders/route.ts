import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import type { EventItem } from "@/data/events";
import { eventEnd, getLastEvent, getNextEvent } from "@/lib/content";
import { sendEmail } from "@/lib/email";
import { DAILY_REMINDER_CAP, dueReminder, reminderEmail, thankYouEmail } from "@/lib/reminders";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { cleanUnusedUploads } from "@/lib/testimony-media";

// Runs every morning at 7 AM (see vercel.json). Vercel calls it with the CRON_SECRET; nobody else can.
// It sends, as due: the one-week reminder, the day-before reminder, and the thank-you email the morning after.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Row = { id: string; name: string; email: string };
type Job = { kind: "week" | "day" | "thanks"; ev: EventItem; column: "reminded_week_at" | "reminded_day_at" | "thanked_at" };

function allowed(req: Request) {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get("authorization") ?? "";
  if (!secret) return false;
  const a = Buffer.from(got);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!allowed(req)) return NextResponse.json({ error: "Not allowed" }, { status: 401 });

  // Also tidy up testimony recordings that were uploaded but never sent. Never lets a problem here stop the emails.
  const store = getSupabaseAdmin();
  if (store) await cleanUnusedUploads(store).catch((e) => console.error("[testimony cleanup]", e));

  const [next, last] = await Promise.all([getNextEvent(), getLastEvent()]);
  const jobs: Job[] = [];
  const due = next ? dueReminder(next) : null;
  if (next && due) jobs.push({ kind: due, ev: next, column: due === "week" ? "reminded_week_at" : "reminded_day_at" });
  // Thank-you: up to two days after the event ends (a second morning catches anyone the first one couldn't).
  if (last && Date.now() - eventEnd(last).getTime() < 50 * 3600 * 1000) jobs.push({ kind: "thanks", ev: last, column: "thanked_at" });
  if (!jobs.length) return NextResponse.json({ sent: 0, reason: "Nothing due today" });

  const db = getSupabaseAdmin();
  if (!db) return NextResponse.json({ error: "Database not configured" }, { status: 500 });

  let budget = DAILY_REMINDER_CAP;
  const report: Record<string, unknown>[] = [];
  for (const job of jobs) {
    if (budget <= 0) break;
    const { data, error } = await db
      .from("registrations")
      .select("id, name, email")
      .eq("event_slug", job.ev.slug)
      .eq("status", "confirmed")
      .is(job.column, null)
      .order("created_at", { ascending: true })
      .limit(budget);
    if (error) {
      console.error("[reminders]", job.kind, error);
      report.push({ kind: job.kind, error: error.message });
      continue;
    }

    const rows = (data ?? []) as Row[];
    const sentIds: string[] = [];
    // Ten at a time keeps it quick without overloading the email service.
    for (let i = 0; i < rows.length; i += 10) {
      const batch = rows.slice(i, i + 10);
      const results = await Promise.all(
        batch.map((r) => {
          const { subject, html } = job.kind === "thanks" ? thankYouEmail(job.ev, r.name) : reminderEmail(job.kind, job.ev, r.name);
          return sendEmail({ to: [{ email: r.email, name: r.name }], subject, html });
        }),
      );
      batch.forEach((r, j) => results[j] && sentIds.push(r.id));
    }
    budget -= rows.length;

    if (sentIds.length) {
      const now = new Date().toISOString();
      await db.from("registrations").update({ [job.column]: now }).in("id", sentIds);
      // The day reminder also counts as the week one, without overwriting a real week date.
      if (job.kind === "day") await db.from("registrations").update({ reminded_week_at: now }).in("id", sentIds).is("reminded_week_at", null);
    }
    console.log(`[reminders] ${job.kind}: sent ${sentIds.length}, failed ${rows.length - sentIds.length}, event ${job.ev.slug}`);
    report.push({ kind: job.kind, event: job.ev.slug, sent: sentIds.length, failed: rows.length - sentIds.length });
  }
  return NextResponse.json({ jobs: report });
}
