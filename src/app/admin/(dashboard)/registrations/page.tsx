import { QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { GhanaMap } from "@/components/GhanaMap";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { queryRegistrations, statusLabel, type Registration } from "@/lib/registrations";
import { deleteRegistration, setRegistrationStatus } from "./actions";

export const metadata = { title: "Registrations" };

const SHOW = 500;

export default async function RegistrationsAdmin({ searchParams }: { searchParams: Promise<{ event?: string; status?: string; q?: string }> }) {
  const { supabase, profile } = await requireStaff();
  const f = await searchParams;
  const isAdmin = profile.role === "admin";

  const [{ data: evs }, { data, count, error }] = await Promise.all([
    supabase.from("events").select("slug, title, starts_at").order("starts_at", { ascending: false, nullsFirst: true }),
    queryRegistrations(supabase, f, SHOW),
  ]);
  const events = (evs ?? []) as { slug: string; title: string }[];
  const rows = (data ?? []) as Registration[];
  const regionCounts = rows.some((r) => r.region)
    ? rows.filter((r) => r.region && r.status !== "cancelled").reduce<Record<string, number>>((c, r) => ({ ...c, [r.region!]: (c[r.region!] ?? 0) + 1 }), {})
    : null;
  const titleOf = (slug: string) => events.find((e) => e.slug === slug)?.title ?? slug;

  const params = new URLSearchParams(Object.entries(f).filter(([, v]) => v) as [string, string][]);
  const here = `/admin/registrations${params.size ? `?${params}` : ""}`;

  return (
    <>
      <AdminHeader
        title="Registrations"
        intro={`${count ?? 0} registration${count === 1 ? "" : "s"}${f.event ? ` for ${titleOf(f.event)}` : ""}${f.q || f.status ? " matching your filters" : ""}.`}
        actions={<a href={`/admin/registrations/export${params.size ? `?${params}` : ""}`} className="btn-primary">Download CSV</a>}
      />

      {(() => {
        const live = rows.filter((r) => r.status === "confirmed");
        const ready = rows.length === 0 || "reminded_week_at" in rows[0];
        return (
          <Card className="mb-6 p-5!">
            <h2 className="text-lg font-extrabold">Reminder emails</h2>
            {ready ? (
              <p className="mt-1 text-sm text-slate-600">
                Sent automatically at 7 AM: a one-week reminder, a see-you-tomorrow reminder (the day before), and a thank-you email the morning after, asking for feedback and testimonies.
                {live.length > 0 && (
                  <>
                    {" "}Of the {live.length} confirmed below, <strong>{live.filter((r) => r.reminded_week_at).length}</strong> got the one-week reminder, <strong>{live.filter((r) => r.reminded_day_at).length}</strong> the day-before one{"thanked_at" in live[0] && <> and <strong>{live.filter((r) => r.thanked_at).length}</strong> the thank-you</>}.
                  </>
                )}
              </p>
            ) : (
              <p className="mt-1 text-sm text-amber-700">Not switched on yet: run <code>supabase/09_reminders.sql</code> in Supabase.</p>
            )}
          </Card>
        );
      })()}

      {regionCounts && (
        <Card className="mb-6">
          <h2 className="mb-4 text-xl font-extrabold">Where they&apos;re coming from</h2>
          <GhanaMap counts={regionCounts} />
          <p className="mt-4 text-xs text-slate-500">From the registrations listed below. Visitors see this map (totals only, no names) on the Events page.</p>
        </Card>
      )}

      <Card className="mb-6 p-5!">
        <form className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
          <div>
            <label htmlFor="event" className="label">Event</label>
            <select id="event" name="event" defaultValue={f.event ?? ""} className="field">
              <option value="">All events</option>
              {events.map((e) => (
                <option key={e.slug} value={e.slug}>{e.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="q" className="label">Search</label>
            <input id="q" name="q" defaultValue={f.q} placeholder="Name, email, phone or church" className="field" />
          </div>
          <div>
            <label htmlFor="status" className="label">Status</label>
            <select id="status" name="status" defaultValue={f.status ?? ""} className="field">
              <option value="">Any</option>
              {Object.entries(statusLabel).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-ghost">Filter</button>
        </form>
      </Card>

      {error ? (
        <Card><p className="font-semibold text-red-700">Couldn&apos;t load registrations: {error.message}</p></Card>
      ) : rows.length === 0 ? (
        <Card className="text-center"><p className="text-slate-600">No registrations yet.</p></Card>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead className="border-b border-slate-200 bg-mist text-xs font-bold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Church · heard via</th>
                {!f.event && <th className="px-4 py-3">Event</th>}
                <th className="px-4 py-3">Registered</th>
                <th className="px-4 py-3">Status</th>
                {isAdmin && <th className="px-4 py-3"><span className="sr-only">Actions</span></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="align-top">
                  <td className="px-4 py-3 font-semibold text-navy-950">
                    {r.name}
                    {r.newsletter_consent && <span className="mt-1 block text-xs font-normal text-slate-500">Wants updates</span>}
                  </td>
                  <td className="px-4 py-3">
                    <a href={`mailto:${r.email}`} className="text-royal-700 hover:underline">{r.email}</a>
                    <a href={`tel:${r.phone.replace(/\s/g, "")}`} className="block text-slate-600">{r.phone}</a>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {r.church || "—"}
                    {r.source && <span className="block text-xs">{r.source}</span>}
                  </td>
                  {!f.event && <td className="px-4 py-3 text-slate-600">{titleOf(r.event_slug)}</td>}
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">{fmtDateTime(r.created_at)}</td>
                  <td className="px-4 py-3">
                    <Badge tone={r.status === "confirmed" ? "green" : r.status === "cancelled" ? "red" : "gold"}>{statusLabel[r.status]}</Badge>
                  </td>
                  {isAdmin && (
                    <td className="space-x-3 px-4 py-3 text-right whitespace-nowrap">
                      {r.status !== "cancelled" ? (
                        <QuickAction action={setRegistrationStatus} label="Cancel" fields={{ id: r.id, status: "cancelled", back: here }} confirm={`Mark ${r.name}'s registration as cancelled?`} />
                      ) : (
                        <QuickAction action={setRegistrationStatus} label="Restore" fields={{ id: r.id, status: "confirmed", back: here }} />
                      )}
                      <QuickAction
                        action={deleteRegistration}
                        label="Delete"
                        fields={{ id: r.id, back: here }}
                        confirm={`Permanently delete ${r.name}'s registration? Use this only if they asked to be removed.`}
                        className="text-sm font-bold text-red-600 hover:underline"
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {(count ?? 0) > SHOW && <p className="border-t border-slate-200 p-4 text-sm text-slate-500">Showing the latest {SHOW}. Download the CSV for all {count}.</p>}
        </div>
      )}
    </>
  );
}
