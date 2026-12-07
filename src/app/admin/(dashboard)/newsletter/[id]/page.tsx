import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Badge, Card } from "@/components/admin/ui";
import { fmtDateTime } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import { renderNewsletter, type Newsletter } from "@/lib/newsletter";
import { deleteDraft, retryAsDraft, saveDraft, sendTestEmail, sendToAll } from "../actions";
import { NewsletterEditor } from "../NewsletterForm";

export const metadata = { title: "Email" };

const DAILY_LIMIT = 300; // Brevo's free plan

export default async function NewsletterPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase, profile } = await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data }, subs] = await Promise.all([
    supabase.from("newsletters").select("*").eq("id", id).maybeSingle(),
    supabase.from("subscribers").select("id", { count: "exact", head: true }).is("unsubscribed_at", null),
  ]);
  if (!data) notFound();
  const n = data as Newsletter;
  const count = subs.count ?? 0;
  const draft = n.status === "draft";
  const isAdmin = profile.role === "admin";

  return (
    <>
      <Link href="/admin/newsletter" className="text-sm font-semibold text-royal-700 hover:underline">← Newsletter</Link>
      <div className="mt-3">
        <AdminHeader
          title={n.subject}
          intro={
            n.status === "sent" ? (
              <>Sent {fmtDateTime(n.sent_at)} to {n.recipients} subscribers by {n.sent_by_name}.</>
            ) : (
              <Badge tone={n.status === "failed" ? "red" : "gray"}>{n.status === "failed" ? "Sending failed" : "Draft, not sent yet"}</Badge>
            )
          }
        />
      </div>

      {n.error && (
        <p className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <strong>Note from Brevo:</strong> {n.error}
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-2 xl:items-start">
        <div className="grid gap-6">
          {draft && (
            <Card>
              <h2 className="mb-5 text-xl font-extrabold">Edit</h2>
              <NewsletterEditor action={saveDraft.bind(null, n.id)} n={n} />
            </Card>
          )}
          {draft && (
            <Card>
              <h2 className="text-xl font-extrabold">Send</h2>
              <p className="mt-1 mb-5 text-sm text-slate-600">Save your changes first. Send yourself a test to check it on your phone.</p>
              <div className="grid gap-5">
                <ActionForm action={sendTestEmail.bind(null, n.id)} submit={`Send a test to ${profile.email}`} pending="Sending…" submitClassName="btn-ghost" className="grid gap-3">
                  {null}
                </ActionForm>
                {isAdmin ? (
                  <div className="rounded-2xl border border-gold-400 bg-gold-400/10 p-5">
                    <p className="font-bold text-navy-950">Send to all {count} subscriber{count === 1 ? "" : "s"}</p>
                    {count > DAILY_LIMIT && (
                      <p className="mt-1 text-sm text-navy-950">
                        Brevo&apos;s free plan sends up to {DAILY_LIMIT} emails a day. With {count} subscribers, upgrade the Brevo plan first, or some people won&apos;t receive it.
                      </p>
                    )}
                    <ActionForm
                      action={sendToAll.bind(null, n.id)}
                      submit="Send now"
                      pending="Sending… keep this page open"
                      confirm={`Send "${n.subject}" to ${count} subscribers now? This can't be undone.`}
                      className="mt-4 grid gap-3"
                    >
                      {null}
                    </ActionForm>
                  </div>
                ) : (
                  <p className="rounded-2xl bg-mist p-4 text-sm text-slate-600">An admin sends it to everyone. Let them know it&apos;s ready.</p>
                )}
              </div>
            </Card>
          )}
          {n.status === "failed" && (
            <Card>
              <p className="text-slate-700">Nothing was delivered. Fix the problem above (often the Brevo key or sender), then try again.</p>
              <div className="mt-4">
                <QuickAction action={retryAsDraft} fields={{ id: n.id }} label="Back to draft" className="btn-primary" />
              </div>
            </Card>
          )}
          {isAdmin && n.status !== "sent" && n.status !== "sending" && (
            <div className="text-right">
              <QuickAction action={deleteDraft} fields={{ id: n.id }} label="Delete this draft" confirm="Delete this draft?" className="text-sm font-bold text-red-600 hover:underline" />
            </div>
          )}
        </div>

        <Card className="p-3! xl:sticky xl:top-6">
          <p className="px-3 pt-2 pb-3 text-sm font-bold text-slate-500 uppercase">Preview</p>
          <iframe title="Email preview" srcDoc={renderNewsletter(n, "#")} sandbox="" className="h-[44rem] w-full rounded-2xl border border-slate-100 bg-mist" />
        </Card>
      </div>
    </>
  );
}
