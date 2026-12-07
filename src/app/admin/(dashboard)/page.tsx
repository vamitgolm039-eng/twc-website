import Link from "next/link";
import { AdminHeader, Badge, Card, Flash } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { eventFromRow, type Announcement, type EventRow } from "@/lib/content";

export const metadata = { title: "Overview" };

export default async function Overview({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { supabase, profile } = await requireStaff();
  const sp = await searchParams;
  const now = new Date();

  const [eventsRes, regAll, subs, inbox, ann, pendingT] = await Promise.all([
    supabase.from("events").select("*").order("starts_at", { ascending: true, nullsFirst: false }),
    supabase.from("registrations").select("id", { count: "exact", head: true }).neq("status", "cancelled"),
    supabase.from("subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null),
    supabase.from("inbox").select("id", { count: "exact", head: true }).eq("read", false),
    supabase.from("announcements").select("*").eq("published", true).order("created_at", { ascending: false }).limit(10),
    supabase.from("testimonies").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);

  const events = ((eventsRes.data ?? []) as EventRow[]).map((r) => ({ row: r, ev: eventFromRow(r) }));
  const upcoming = events.filter(({ ev }) => !ev.startsAt || new Date(ev.endsAt ?? ev.startsAt) > now);
  const next = upcoming.find(({ row }) => row.published) ?? null;
  const drafts = upcoming.filter(({ row }) => !row.published);

  let nextCount: number | null = null;
  if (next) {
    const { count } = await supabase.from("registrations").select("id", { count: "exact", head: true }).eq("event_slug", next.row.slug).neq("status", "cancelled");
    nextCount = count ?? 0;
  }
  const live = ((ann.data ?? []) as Announcement[]).find(
    (a) => (!a.starts_at || new Date(a.starts_at) <= now) && (!a.ends_at || new Date(a.ends_at) > now),
  );
  const firstName = (profile.full_name || "").split(" ")[0];
  const dbMissing = eventsRes.error?.code === "42P01" || eventsRes.error?.message.includes("does not exist");

  return (
    <>
      <AdminHeader title={`Welcome${firstName ? `, ${firstName}` : ""}`} intro="Here's what's happening on the website." />
      <Flash code={sp.error} />
      {dbMissing && (
        <p className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
          The database tables are missing. Run supabase/02_admin.sql in the Supabase SQL Editor (see README).
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <p className="eyebrow">Next convocation on the website</p>
          {next ? (
            <>
              <h2 className="mt-2 text-2xl font-black text-navy-950">{next.ev.title}</h2>
              <p className="mt-1 text-slate-600">
                {next.ev.startsAt ? fmtDateTime(next.ev.startsAt) : "Date not announced yet"} · {next.ev.venue || "Venue to be announced"}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge tone={next.ev.registrationOpen ? "green" : "gray"}>{next.ev.registrationOpen ? "Registration open" : "Registration closed"}</Badge>
                <Badge tone="blue">{nextCount} registered</Badge>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/admin/events/${next.row.id}`} className="btn-primary">Edit event</Link>
                <Link href={`/admin/registrations?event=${next.row.slug}`} className="btn-ghost">See registrations</Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-2 text-2xl font-black text-navy-950">No upcoming event yet</h2>
              <p className="mt-1 text-slate-600">The website is showing &ldquo;details coming soon&rdquo; with a sign-up to be notified.</p>
              <Link href="/admin/events/new" className="btn-primary mt-6">Add the next event</Link>
            </>
          )}
          {drafts.length > 0 && (
            <p className="mt-6 text-sm text-slate-500">
              {drafts.length} draft event{drafts.length > 1 ? "s" : ""} not yet published.{" "}
              <Link href="/admin/events" className="font-semibold text-royal-700 hover:underline">Review</Link>
            </p>
          )}
        </Card>

        <div className="grid gap-6 sm:grid-cols-2">
          {[
            { n: regAll.count ?? 0, label: "Registrations (all events)", href: "/admin/registrations" },
            { n: subs.count ?? 0, label: "Newsletter subscribers", href: "/admin/subscribers/export", cta: "Download list" },
            { n: inbox.count ?? 0, label: "Unread in Inbox", href: "/admin/inbox" },
            { n: pendingT.count ?? 0, label: "Testimonies to review", href: "/admin/testimonies" },
          ].map((s) => (
            <Card key={s.label} className="p-6!">
              <p className="font-display text-4xl font-black text-navy-950">{s.n.toLocaleString("en-GB")}</p>
              <p className="mt-1 text-sm font-semibold text-slate-600">{s.label}</p>
              <a href={s.href} className="mt-3 inline-block text-sm font-bold text-royal-700 hover:underline">{s.cta ?? "Open"} →</a>
            </Card>
          ))}
        </div>
      </div>

      <Card className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Announcement banner</p>
            <p className="mt-2 font-semibold text-navy-950">{live ? live.message : "No banner is showing right now."}</p>
          </div>
          <Link href="/admin/announcements" className="btn-ghost">{live ? "Manage" : "Add one"}</Link>
        </div>
      </Card>
    </>
  );
}
