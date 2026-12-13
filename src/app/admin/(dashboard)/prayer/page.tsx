import Link from "next/link";
import { QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { deletePrayer, setPrayer } from "./actions";

export const metadata = { title: "Prayer wall" };

type Row = { id: string; created_at: string; name: string; body: string; status: "pending" | "approved" | "rejected" | "answered"; prayed_count: number };

const tabs = [
  { id: "pending", label: "Waiting for review" },
  { id: "approved", label: "On the wall" },
  { id: "answered", label: "Answered" },
  { id: "rejected", label: "Not published" },
] as const;

export default async function PrayerAdmin({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { supabase, profile } = await requireStaff();
  const sp = await searchParams;
  const status = tabs.find((t) => t.id === sp.status)?.id ?? "pending";
  const [{ data, error }, ...counts] = await Promise.all([
    supabase.from("prayer_requests").select("*").eq("status", status).order("created_at", { ascending: false }).limit(300),
    ...tabs.map((t) => supabase.from("prayer_requests").select("id", { count: "exact", head: true }).eq("status", t.id)),
  ]);
  const rows = (data ?? []) as Row[];

  return (
    <>
      <AdminHeader
        title="Prayer wall"
        intro={<>Requests sent from the <Link href="/prayer" target="_blank" className="font-semibold text-royal-700 hover:underline">Prayer Wall</Link>. Nothing appears on the website until it&apos;s approved. Mark a request <strong>Answered</strong> when you hear God came through: it stays on the wall with a badge.</>}
      />
      {error ? (
        <Card>
          <p className="text-slate-700">
            The prayer wall needs a one-time database update. Run <code className="rounded bg-mist px-1.5 py-0.5">supabase/08_engagement.sql</code> in Supabase (SQL Editor), then refresh this page.
          </p>
        </Card>
      ) : (
        <>
          <nav aria-label="Status" className="mb-6 flex flex-wrap gap-2">
            {tabs.map((t, i) => (
              <Link
                key={t.id}
                href={`/admin/prayer?status=${t.id}`}
                className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${status === t.id ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 bg-white text-navy-900 hover:border-navy-900"}`}
              >
                {t.label} <span className="opacity-60">{counts[i].count ?? 0}</span>
              </Link>
            ))}
          </nav>
          {rows.length === 0 ? (
            <Card className="text-center">
              <p className="text-slate-600">{status === "pending" ? "No requests waiting. 🙏" : "None here."}</p>
            </Card>
          ) : (
            <ul className="grid gap-4">
              {rows.map((p) => (
                <li key={p.id}>
                  <Card className="p-5! sm:p-6!">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                      {p.status === "answered" && <Badge tone="gold">Answered</Badge>}
                      <span>{fmtDateTime(p.created_at)}</span>
                      <span>·</span>
                      <span>{p.prayed_count} prayed</span>
                    </div>
                    <p className="mt-3 font-bold text-navy-950">{p.name}</p>
                    <p className="mt-1 whitespace-pre-line text-slate-700">{p.body}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                      {(p.status === "pending" || p.status === "rejected") && (
                        <QuickAction action={setPrayer} fields={{ id: p.id, status: "approved" }} label="Approve & put on the wall" className="btn-primary px-4! py-2! text-sm" />
                      )}
                      {p.status === "approved" && <QuickAction action={setPrayer} fields={{ id: p.id, status: "answered" }} label="Mark as answered 🙌" className="btn-ghost px-4! py-2! text-sm" />}
                      {p.status === "answered" && <QuickAction action={setPrayer} fields={{ id: p.id, status: "approved" }} label="Undo answered" />}
                      {p.status !== "rejected" && <QuickAction action={setPrayer} fields={{ id: p.id, status: "rejected" }} label={p.status === "pending" ? "Don't publish" : "Take down"} />}
                      {profile.role === "admin" && (
                        <QuickAction action={deletePrayer} fields={{ id: p.id }} label="Delete" confirm="Permanently delete this prayer request?" className="ml-auto text-sm font-bold text-red-600 hover:underline" />
                      )}
                    </div>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
