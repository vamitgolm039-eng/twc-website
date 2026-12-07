import Link from "next/link";
import { notFound } from "next/navigation";
import { QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Card } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import type { EventRow } from "@/lib/content";
import { deleteEvent, saveEvent } from "../actions";
import { EventForm } from "../EventForm";

export const metadata = { title: "Edit event" };

export default async function EditEvent({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ blocked?: string }> }) {
  const { supabase, profile } = await requireStaff();
  const [{ id }, { blocked }] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const ev = data as EventRow;

  return (
    <>
      <Link href="/admin/events" className="text-sm font-semibold text-royal-700 hover:underline">← All events</Link>
      <div className="mt-3">
        <AdminHeader
          title={ev.title}
          intro={<>Web address: <code className="rounded bg-white px-1.5 py-0.5 text-sm">{ev.slug}</code></>}
          actions={
            <>
              <Link href={`/admin/editions/new?fromEvent=${ev.id}`} className="btn-ghost">Turn into an edition</Link>
              {ev.published && <Link href="/events" target="_blank" className="btn-ghost">View on site ↗</Link>}
            </>
          }
        />
      </div>
      {blocked && (
        <p role="alert" className="mb-6 rounded-xl border border-gold-400 bg-gold-400/15 px-4 py-3 text-sm font-semibold text-navy-950">
          This event has {blocked} registration{blocked === "1" ? "" : "s"}, so it can&apos;t be deleted. Unpublish it instead to hide it from the website.
        </p>
      )}
      <Card>
        <EventForm action={saveEvent.bind(null, ev.id)} event={ev} />
      </Card>
      {profile.role === "admin" && (
        <div className="mt-6 flex justify-end">
          <QuickAction
            action={deleteEvent}
            fields={{ id: ev.id }}
            label="Delete this event"
            confirm={`Delete "${ev.title}"? This can't be undone.`}
            className="text-sm font-bold text-red-600 hover:underline"
          />
        </div>
      )}
    </>
  );
}
