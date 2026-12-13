import Link from "next/link";
import { AdminHeader, Badge, Card, Flash } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { kindLabel, kinds, type InboxRow } from "./shared";

export const metadata = { title: "Inbox" };

export default async function InboxAdmin({ searchParams }: { searchParams: Promise<{ kind?: string; msg?: string }> }) {
  const { supabase } = await requireStaff();
  const sp = await searchParams;
  const kind = kinds.find((k) => k.id === sp.kind)?.id ?? "all";
  let q = supabase.from("inbox").select("*").order("created_at", { ascending: false }).limit(500);
  if (kind !== "all") q = q.eq("kind", kind);
  const [{ data }, unread] = await Promise.all([q, supabase.from("inbox").select("kind").eq("read", false)]);
  const rows = (data ?? []) as InboxRow[];
  const unreadBy = (k: string) => (unread.data ?? []).filter((r: { kind: string }) => k === "all" || r.kind === k).length;

  return (
    <>
      <AdminHeader
        title="Inbox"
        intro="Messages from the Contact and Partners pages, volunteer sign-ups and feedback. Each one is also emailed to the TWC Gmail."
        actions={kind === "volunteer" && rows.length > 0 ? <a href="/admin/inbox/export?kind=volunteer" download className="btn-primary">Download volunteers (CSV)</a> : undefined}
      />
      <Flash code={sp.msg} />
      <nav aria-label="Type" className="mb-6 flex flex-wrap gap-2">
        {kinds.map((k) => (
          <Link
            key={k.id}
            href={k.id === "all" ? "/admin/inbox" : `/admin/inbox?kind=${k.id}`}
            className={`rounded-full border-2 px-4 py-1.5 text-sm font-bold ${kind === k.id ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 bg-white text-navy-900 hover:border-navy-900"}`}
          >
            {k.label}
            {unreadBy(k.id) > 0 && <span className="ml-1.5 rounded-full bg-gold-500 px-1.5 text-xs text-navy-950">{unreadBy(k.id)}</span>}
          </Link>
        ))}
      </nav>

      {kind === "feedback" && rows.some((r) => r.data?.overall) && (() => {
        const avg = (k: "overall" | "worship" | "word" | "organisation") => {
          const v = rows.map((r) => r.data?.[k]).filter((n): n is number => typeof n === "number" && n > 0);
          return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : "–";
        };
        const again = rows.filter((r) => r.data?.again);
        const yes = again.filter((r) => r.data?.again === "Yes").length;
        return (
          <Card className="mb-6">
            <h2 className="text-lg font-extrabold">Average ratings ({rows.filter((r) => r.data?.overall).length} responses)</h2>
            <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
              {[["Overall", avg("overall")], ["Worship", avg("worship")], ["The Word", avg("word")], ["Organisation", avg("organisation")], ["Would come again", again.length ? `${Math.round((yes / again.length) * 100)}%` : "–"]].map(([l, v]) => (
                <div key={l} className="rounded-2xl bg-mist p-4 text-center">
                  <dd className="font-serif text-3xl font-semibold text-navy-950">{v}{v !== "–" && !v.endsWith("%") ? <span className="text-base text-gold-500"> ★</span> : null}</dd>
                  <dt className="mt-1 text-xs font-bold text-slate-500 uppercase">{l}</dt>
                </div>
              ))}
            </dl>
          </Card>
        );
      })()}

      {rows.length === 0 ? (
        <Card className="text-center"><p className="text-slate-600">Nothing here yet.</p></Card>
      ) : (
        <ul className="divide-y divide-slate-100 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {rows.map((m) => (
            <li key={m.id}>
              <Link href={`/admin/inbox/${m.id}`} className={`grid gap-1 px-5 py-4 hover:bg-mist sm:grid-cols-[12rem_1fr_auto] sm:items-center sm:gap-4 ${m.read ? "" : "bg-sky-100/40"}`}>
                <span className={`truncate ${m.read ? "text-slate-700" : "font-extrabold text-navy-950"}`}>
                  {!m.read && <span className="mr-2 inline-block size-2 rounded-full bg-royal-600 align-middle" aria-label="Unread" />}
                  {m.name}
                </span>
                <span className="min-w-0 truncate text-sm text-slate-600">
                  <Badge tone={m.kind === "volunteer" ? "green" : m.kind === "feedback" ? "gold" : "blue"}>{kindLabel[m.kind]}</Badge>{" "}
                  <span className={m.read ? "" : "font-semibold text-navy-950"}>{m.kind === "volunteer" ? m.data?.units?.join(", ") : m.subject}</span>
                  {m.message && <span className="text-slate-500"> · {m.message.slice(0, 120)}</span>}
                </span>
                <span className="text-xs whitespace-nowrap text-slate-500">{fmtDateTime(m.created_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
