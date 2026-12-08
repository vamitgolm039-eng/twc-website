import Link from "next/link";
import { AdminHeader, Card } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";

export const metadata = { title: "Activity" };

type Entry = { id: number; created_at: string; actor_name: string | null; action: string; area: string; target: string | null; details: string | null };

const AREAS = ["Account", "Events", "Registrations", "Inbox", "Editions", "Gallery", "Testimonies", "Announcements", "Newsletter", "Site content", "Team access"];

export default async function ActivityPage({ searchParams }: { searchParams: Promise<{ area?: string }> }) {
  const { supabase } = await requireStaff("admin");
  const { area } = await searchParams;
  const filter = area && AREAS.includes(area) ? area : undefined;
  let query = supabase.from("activity_log").select("*").order("created_at", { ascending: false }).limit(300);
  if (filter) query = query.eq("area", filter);
  const { data, error } = await query;
  const rows = (data ?? []) as Entry[];

  return (
    <>
      <AdminHeader title="Activity" intro="Who did what in the dashboard, newest first: sign-ins, changes, deletions, downloads and newsletters sent. Only admins can see this, and nobody can edit it." />

      <nav aria-label="Filter by area" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {[undefined, ...AREAS].map((a) => (
          <Link
            key={a ?? "all"}
            href={a ? `/admin/activity?area=${encodeURIComponent(a)}` : "/admin/activity"}
            aria-current={filter === a ? "page" : undefined}
            className={`shrink-0 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition-colors ${
              filter === a ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 text-navy-900 hover:border-navy-900"
            }`}
          >
            {a ?? "Everything"}
          </Link>
        ))}
      </nav>

      {error ? (
        <Card>
          <p className="font-semibold text-red-700">The activity log isn&apos;t set up yet. Run supabase/05_security.sql in Supabase (see README).</p>
        </Card>
      ) : rows.length === 0 ? (
        <Card className="text-center">
          <p className="text-lg font-bold text-navy-950">Nothing recorded yet</p>
          <p className="mt-1 text-slate-600">Changes made in the dashboard will appear here.</p>
        </Card>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1 px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-navy-950">
                  <strong>{r.actor_name ?? "Someone"}</strong> {r.action}{" "}
                  <span className="text-slate-500">{r.area}</span>
                  {r.target && <>: <span className="font-semibold">&ldquo;{r.target}&rdquo;</span></>}
                </p>
                {r.details && <p className="text-sm text-slate-500">{r.details}</p>}
              </div>
              <time dateTime={r.created_at} className="shrink-0 text-sm text-slate-500">{fmtDateTime(r.created_at)}</time>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
