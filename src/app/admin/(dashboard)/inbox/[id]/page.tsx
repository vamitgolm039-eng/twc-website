import Link from "next/link";
import { isAnonEmail } from "@/lib/feedback";
import { notFound } from "next/navigation";
import { QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { deleteMessage, markUnread } from "../actions";
import { kindLabel, type InboxRow } from "../shared";

export const metadata = { title: "Message" };

export default async function InboxMessage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, profile } = await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await supabase.from("inbox").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const m = data as InboxRow;
  // Opening a message marks it as read, like email.
  if (!m.read) await supabase.from("inbox").update({ read: true }).eq("id", id);

  const phone = m.phone?.replace(/[^\d+]/g, "") ?? "";
  const wa = phone ? phone.replace(/^\+/, "").replace(/^0/, "233") : "";
  const replySubject = encodeURIComponent(`Re: ${m.kind === "volunteer" ? "Volunteering with The Worship Convocation" : m.subject ?? "Your message"}`);

  return (
    <>
      <Link href={`/admin/inbox?kind=${m.kind}`} className="text-sm font-semibold text-royal-700 hover:underline">← Inbox</Link>
      <div className="mt-3">
        <AdminHeader title={m.name} intro={<><Badge tone={m.kind === "volunteer" ? "green" : m.kind === "feedback" ? "gold" : "blue"}>{kindLabel[m.kind]}</Badge> <span className="ml-1">{fmtDateTime(m.created_at)}</span></>} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr] lg:items-start">
        <Card>
          {m.kind === "volunteer" ? (
            <>
              <p className="eyebrow">Wants to serve in</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {(m.data?.units ?? []).map((u) => <li key={u} className="rounded-full bg-mist px-4 py-2 text-sm font-bold text-navy-950">{u}</li>)}
              </ul>
              {m.data?.church && <p className="mt-5 text-slate-700"><span className="font-semibold text-navy-950">Church:</span> {m.data.church}</p>}
              {m.message && (
                <>
                  <p className="eyebrow mt-6">Skills or experience</p>
                  <p className="mt-2 whitespace-pre-line text-slate-700">{m.message}</p>
                </>
              )}
            </>
          ) : (
            <>
              <p className="eyebrow">{m.subject}</p>
              <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-slate-800">{m.message}</p>
            </>
          )}
        </Card>
        <Card>
          <dl className="grid gap-4 text-sm">
            <div><dt className="font-bold text-slate-500 uppercase">Email</dt><dd>{isAnonEmail(m.email) ? "Not given (anonymous)" : <a href={`mailto:${m.email}?subject=${replySubject}`} className="break-all text-royal-700 hover:underline">{m.email}</a>}</dd></div>
            {phone && <div><dt className="font-bold text-slate-500 uppercase">Phone</dt><dd><a href={`tel:${phone}`} className="text-royal-700 hover:underline">{m.phone}</a></dd></div>}
          </dl>
          <div className="mt-6 grid gap-3">
            {!isAnonEmail(m.email) && <a href={`mailto:${m.email}?subject=${replySubject}`} className="btn-primary">Reply by email</a>}
            {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">WhatsApp</a>}
          </div>
          <div className="mt-6 flex flex-wrap justify-between gap-3 border-t border-slate-100 pt-4">
            <QuickAction action={markUnread} fields={{ id: m.id }} label="Mark as unread" />
            {profile.role === "admin" && <QuickAction action={deleteMessage} fields={{ id: m.id }} label="Delete" confirm="Delete this message?" className="text-sm font-bold text-red-600 hover:underline" />}
          </div>
        </Card>
      </div>
    </>
  );
}
