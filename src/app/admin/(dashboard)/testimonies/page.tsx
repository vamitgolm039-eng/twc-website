import Link from "next/link";
import { ActionForm, QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { deleteTestimony, editTestimony, setTestimony } from "./actions";

export const metadata = { title: "Testimonies" };

type Row = { id: string; created_at: string; name: string; email: string; edition_year: number | null; body: string; status: "pending" | "approved" | "rejected"; featured: boolean; video_url?: string | null };

const tabs = [
  { id: "pending", label: "Waiting for review" },
  { id: "approved", label: "On the website" },
  { id: "rejected", label: "Not published" },
] as const;

export default async function TestimoniesAdmin({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { supabase, profile } = await requireStaff();
  const sp = await searchParams;
  const status = tabs.find((t) => t.id === sp.status)?.id ?? "pending";
  const [{ data }, ...counts] = await Promise.all([
    supabase.from("testimonies").select("*").eq("status", status).order("featured", { ascending: false }).order("created_at", { ascending: false }).limit(300),
    ...tabs.map((t) => supabase.from("testimonies").select("id", { count: "exact", head: true }).eq("status", t.id)),
  ]);
  const rows = (data ?? []) as Row[];

  return (
    <>
      <AdminHeader
        title="Testimonies"
        intro={<>Shared through the <Link href="/testimonies" target="_blank" className="font-semibold text-royal-700 hover:underline">Testimonies page</Link>. Nothing appears on the website until it&apos;s approved. Featured ones show first, and the top three appear on Home.</>}
      />
      <nav aria-label="Status" className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t, i) => (
          <Link
            key={t.id}
            href={`/admin/testimonies?status=${t.id}`}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${status === t.id ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 bg-white text-navy-900 hover:border-navy-900"}`}
          >
            {t.label} <span className="opacity-60">{counts[i].count ?? 0}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <Card className="text-center">
          <p className="text-slate-600">{status === "pending" ? "No testimonies waiting. 🙌" : "None here."}</p>
        </Card>
      ) : (
        <ul className="grid gap-4">
          {rows.map((t) => (
            <li key={t.id}>
              <Card className="p-5! sm:p-6!">
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                  {t.featured && <Badge tone="gold">Featured</Badge>}
                  {t.edition_year && <Badge tone="blue">TWC {t.edition_year}</Badge>}
                  <span>{fmtDateTime(t.created_at)}</span>
                  <span>·</span>
                  <a href={`mailto:${t.email}`} className="text-royal-700 hover:underline">{t.email}</a>
                </div>
                {t.video_url && (
                  <a href={t.video_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-bold text-royal-700 hover:underline">
                    ▶ Video: {t.video_url}
                  </a>
                )}
                <details className="group mt-3">
                  <summary className="cursor-pointer list-none">
                    <p className="font-bold text-navy-950">{t.name}</p>
                    <p className="mt-1 whitespace-pre-line text-slate-700 group-open:hidden">{t.body}</p>
                    <span className="mt-2 inline-block text-xs font-bold text-royal-700 group-open:hidden">Fix a typo</span>
                  </summary>
                  <ActionForm action={editTestimony.bind(null, t.id)} submit="Save edits" className="mt-3 grid gap-3">
                    <input name="name" defaultValue={t.name} maxLength={80} aria-label="Name" className="field" />
                    <textarea name="body" defaultValue={t.body} rows={6} maxLength={3000} aria-label="Testimony" className="field" />
                  </ActionForm>
                </details>
                <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                  {t.status !== "approved" && <QuickAction action={setTestimony} fields={{ id: t.id, status: "approved" }} label="Approve & publish" className="btn-primary px-4! py-2! text-sm" />}
                  {t.status === "approved" && (
                    <QuickAction action={setTestimony} fields={{ id: t.id, featured: String(!t.featured) }} label={t.featured ? "Unfeature" : "Feature"} className="btn-ghost px-4! py-2! text-sm" />
                  )}
                  {t.status !== "rejected" && <QuickAction action={setTestimony} fields={{ id: t.id, status: "rejected" }} label={t.status === "approved" ? "Take down" : "Don't publish"} />}
                  {t.status === "rejected" && <QuickAction action={setTestimony} fields={{ id: t.id, status: "pending" }} label="Move back to review" />}
                  {profile.role === "admin" && (
                    <QuickAction action={deleteTestimony} fields={{ id: t.id }} label="Delete" confirm={`Permanently delete ${t.name}'s testimony?`} className="ml-auto text-sm font-bold text-red-600 hover:underline" />
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
