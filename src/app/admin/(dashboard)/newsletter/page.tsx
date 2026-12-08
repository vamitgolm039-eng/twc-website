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
  const [{ data, error }, subs, gone, active] = await Promise.all([
    supabase.from("newsletters").select("*").order("created_at", { ascending: false }).limit(200),
    supabase.from("subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null),
    supabase.from("subscribers").select("email, unsubscribed_at").not("unsubscribed_at", "is", null).order("unsubscribed_at", { ascending: false }).limit(100),
    supabase.from("subscribers").select("email, name, source, created_at").is("unsubscribed_at", null).order("created_at", { ascending: false }).limit(200),
  ]);
  const subscribed = (active.data ?? []) as { email: string; name: string | null; source: string | null; created_at: string }[];
  const dayAgo = new Date().getTime() - 24 * 60 * 60 * 1000;
  const unsubscribed = (gone.data ?? []) as { email: string; unsubscribed_at: string }[];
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
      <Card className="mt-8">
        <h2 className="text-xl font-extrabold">Subscribers ({subs.count ?? 0})</h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">Newest first. New sign-ups appear here by themselves within about 20 seconds.</p>
        {subscribed.length === 0 ? (
          <p className="text-slate-500">Nobody has subscribed yet.</p>
        ) : (
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto text-sm">
            {subscribed.map((s) => (
              <li key={s.email} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="min-w-0">
                  <span className="font-semibold text-navy-950">{s.email}</span>
                  {s.name && <span className="text-slate-500"> · {s.name}</span>}
                  {new Date(s.created_at).getTime() > dayAgo && (
                    <span className="ml-2">
                      <Badge tone="green">New</Badge>
                    </span>
                  )}
                </span>
                <span className="text-slate-500">
                  {fmtDateTime(s.created_at)}
                  {s.source ? ` · ${s.source}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card className="mt-8">
        <h2 className="text-xl font-extrabold">Unsubscribed ({unsubscribed.length})</h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">
          People who used the unsubscribe link, Gmail&apos;s own &quot;Unsubscribe&quot; button, or marked an email as spam. They won&apos;t get newsletters unless they sign up again. This list updates by itself.
        </p>
        {unsubscribed.length === 0 ? (
          <p className="text-slate-500">Nobody has unsubscribed.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm">
            {unsubscribed.map((u) => (
              <li key={u.email} className="flex flex-wrap justify-between gap-2 py-2">
                <span className="font-semibold text-navy-950">{u.email}</span>
                <span className="text-slate-500">{fmtDateTime(u.unsubscribed_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
