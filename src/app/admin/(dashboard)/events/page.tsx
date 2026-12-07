import Link from "next/link";
import { QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Badge, Card, Flash } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import type { EventRow } from "@/lib/content";
import { togglePublished } from "./actions";

export const metadata = { title: "Events" };

export default async function EventsAdmin({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { supabase } = await requireStaff();
  const { msg } = await searchParams;
  const { data } = await supabase.from("events").select("*").order("starts_at", { ascending: false, nullsFirst: true });
  const rows = (data ?? []) as EventRow[];
  const { data: regs } = await supabase.from("registrations").select("event_slug").neq("status", "cancelled");
  const counts = new Map<string, number>();
  (regs ?? []).forEach((r: { event_slug: string }) => counts.set(r.event_slug, (counts.get(r.event_slug) ?? 0) + 1));
  const now = new Date();

  return (
    <>
      <AdminHeader
        title="Events"
        intro="The next published, upcoming event shows on the Home and Events pages with its countdown and registration form."
        actions={<Link href="/admin/events/new" className="btn-primary">+ New event</Link>}
      />
      <Flash code={msg} />
      {rows.length === 0 ? (
        <Card className="text-center">
          <p className="text-lg font-bold text-navy-950">No events yet</p>
          <p className="mt-1 text-slate-600">Add the next convocation when the details are ready. You can save it as a draft first.</p>
          <Link href="/admin/events/new" className="btn-primary mt-6">Add the next event</Link>
        </Card>
      ) : (
        <ul className="grid gap-4">
          {rows.map((r) => {
            const past = r.starts_at && new Date(r.ends_at ?? r.starts_at) <= now;
            return (
              <li key={r.id}>
                <Card className="flex flex-wrap items-center justify-between gap-4 p-5! sm:p-6!">
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-2">
                      {r.published ? <Badge tone="green">On the website</Badge> : <Badge>Draft</Badge>}
                      {past ? <Badge>Past</Badge> : <Badge tone="blue">Upcoming</Badge>}
                      {!past && <Badge tone={r.registration_open ? "gold" : "gray"}>{r.registration_open ? "Registration open" : "Registration closed"}</Badge>}
                    </div>
                    <h2 className="mt-2 text-xl font-extrabold text-navy-950">{r.title}</h2>
                    <p className="text-sm text-slate-600">
                      {r.starts_at ? fmtDateTime(r.starts_at) : "Date to be announced"} · {r.venue || "Venue to be announced"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <Link href={`/admin/registrations?event=${r.slug}`} className="text-sm font-bold text-royal-700 hover:underline">
                      {counts.get(r.slug) ?? 0} registered
                    </Link>
                    <QuickAction action={togglePublished} label={r.published ? "Unpublish" : "Publish"} fields={{ id: r.id, published: String(!r.published) }} />
                    <Link href={`/admin/events/${r.id}`} className="btn-ghost px-4! py-2! text-sm">Edit</Link>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
