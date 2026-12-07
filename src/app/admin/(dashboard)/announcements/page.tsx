import Link from "next/link";
import { ActionForm, QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Badge, Card, Check, Field, Flash } from "@/components/admin/ui";
import { fmtDateTime, isoToGhanaInput } from "@/lib/admin";
import { requireStaff } from "@/lib/auth";
import type { Announcement } from "@/lib/content";
import { deleteAnnouncement, saveAnnouncement, toggleAnnouncement } from "./actions";

export const metadata = { title: "Announcements" };

function statusOf(a: Announcement, now: Date): { label: string; tone: "green" | "gray" | "blue" } {
  if (!a.published) return { label: "Off", tone: "gray" };
  if (a.starts_at && new Date(a.starts_at) > now) return { label: "Scheduled", tone: "blue" };
  if (a.ends_at && new Date(a.ends_at) <= now) return { label: "Ended", tone: "gray" };
  return { label: "Live", tone: "green" };
}

export default async function AnnouncementsAdmin({ searchParams }: { searchParams: Promise<{ msg?: string; edit?: string }> }) {
  const { supabase } = await requireStaff();
  const { msg, edit } = await searchParams;
  const { data } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
  const rows = (data ?? []) as Announcement[];
  const editing = edit ? rows.find((a) => a.id === edit) : undefined;
  const now = new Date();
  const showing = rows.find((a) => statusOf(a, now).label === "Live");

  return (
    <>
      <AdminHeader title="Announcements" intro="A short gold banner at the top of every page, e.g. “Registration for TWC'27 is open”. When several are live, the newest one shows." />
      <Flash code={msg} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <Card>
          <h2 className="mb-5 text-xl font-extrabold">{editing ? "Edit announcement" : "New announcement"}</h2>
          <ActionForm key={editing?.id ?? "new"} action={saveAnnouncement.bind(null, editing?.id ?? null)} submit={editing ? "Save changes" : "Add announcement"} footer={editing && <Link href="/admin/announcements" className="text-sm font-semibold text-slate-600 hover:underline">Cancel</Link>}>
            <Field label="Message *" htmlFor="message" hint="Up to 200 characters.">
              <textarea id="message" name="message" rows={2} maxLength={200} required defaultValue={editing?.message} className="field" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Link (optional)" htmlFor="link_url" hint="e.g. /events or https://…">
                <input id="link_url" name="link_url" defaultValue={editing?.link_url ?? ""} className="field" />
              </Field>
              <Field label="Link text" htmlFor="link_label" hint="e.g. Register now">
                <input id="link_label" name="link_label" maxLength={40} defaultValue={editing?.link_label ?? ""} className="field" />
              </Field>
              <Field label="Show from (optional)" htmlFor="starts_at" hint="Ghana time. Empty = straight away.">
                <input id="starts_at" name="starts_at" type="datetime-local" defaultValue={isoToGhanaInput(editing?.starts_at)} className="field" />
              </Field>
              <Field label="Hide after (optional)" htmlFor="ends_at" hint="Empty = until you switch it off.">
                <input id="ends_at" name="ends_at" type="datetime-local" defaultValue={isoToGhanaInput(editing?.ends_at)} className="field" />
              </Field>
            </div>
            <Check name="published" label="Switched on" defaultChecked={editing?.published ?? true} />
          </ActionForm>
        </Card>

        <div>
          <Card className="mb-6 p-5!">
            <p className="eyebrow">On the website now</p>
            {showing ? (
              <div className="mt-3 rounded-xl bg-gold-500 px-4 py-2 text-center text-sm font-semibold text-navy-950">
                {showing.message} {showing.link_url && <span className="font-extrabold underline">{showing.link_label || "Learn more"} →</span>}
              </div>
            ) : (
              <p className="mt-2 text-slate-600">No banner is showing.</p>
            )}
          </Card>
          {rows.length > 0 && (
            <ul className="grid gap-3">
              {rows.map((a) => {
                const st = statusOf(a, now);
                return (
                  <li key={a.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold text-navy-950">{a.message}</p>
                      <Badge tone={st.tone}>{st.label}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {a.starts_at ? `From ${fmtDateTime(a.starts_at)}` : "From creation"} · {a.ends_at ? `until ${fmtDateTime(a.ends_at)}` : "no end date"}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-4">
                      <Link href={`/admin/announcements?edit=${a.id}`} className="text-sm font-bold text-royal-700 hover:underline">Edit</Link>
                      <QuickAction action={toggleAnnouncement} label={a.published ? "Switch off" : "Switch on"} fields={{ id: a.id, published: String(!a.published) }} />
                      <QuickAction action={deleteAnnouncement} label="Delete" fields={{ id: a.id }} confirm="Delete this announcement?" className="text-sm font-bold text-red-600 hover:underline" />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
