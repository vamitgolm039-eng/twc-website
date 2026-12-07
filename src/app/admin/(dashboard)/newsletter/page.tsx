import Link from "next/link";
import { AdminHeader, Badge, Card, Flash } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import type { Newsletter } from "@/lib/newsletter";

export const metadata = { title: "Newsletter" };

const tone = { draft: "gray", sending: "gold", sent: "green", failed: "red" } as const;
const label = { draft: "Draft", sending: "Sending…", sent: "Sent", failed: "Failed" } as const;

export default async function NewsletterAdmin({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { supabase } = await requireStaff();
  const { msg } = await searchParams;
  const [{ data, error }, subs] = await Promise.all([
    supabase.from("newsletters").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null),
  ]);
  const rows = (data ?? []) as Newsletter[];

  return (
    <>
      <AdminHeader
        title="Newsletter"
        intro={<>Email everyone who signed up on the website ({subs.count ?? 0} subscriber{subs.count === 1 ? "" : "s"}). Every email has an unsubscribe link. <a href="/admin/subscribers/export" className="font-semibold text-royal-700 hover:underline">Download the list</a></>}
        actions={<Link href="/admin/newsletter/new" className="btn-primary">+ New email</Link>}
      />
      <Flash code={msg} />
      {error && (
        <Card className="mb-6">
          <p className="font-semibold text-red-700">The newsletter table is missing. Run supabase/04_newsletter.sql in Supabase (see README).</p>
        </Card>
      )}
      {rows.length === 0 ? (
        <Card className="text-center">
          <p className="text-lg font-bold text-navy-950">No emails yet</p>
          <p className="mt-1 text-slate-600">Write your first update: a new date, a reminder the week before, or a thank-you after the convocation.</p>
          <Link href="/admin/newsletter/new" className="btn-primary mt-6">Write an email</Link>
        </Card>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {rows.map((n) => (
            <li key={n.id}>
              <Link href={`/admin/newsletter/${n.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-mist">
                <span className="min-w-0">
                  <span className="block truncate font-bold text-navy-950">{n.subject}</span>
                  <span className="text-sm text-slate-500">
                    {n.status === "sent" ? `Sent ${fmtDateTime(n.sent_at)} to ${n.recipients} by ${n.sent_by_name}` : `Last edited ${fmtDateTime(n.updated_at)}`}
                  </span>
                </span>
                <Badge tone={tone[n.status]}>{label[n.status]}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
