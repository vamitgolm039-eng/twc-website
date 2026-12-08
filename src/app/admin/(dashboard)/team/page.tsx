import { ActionForm, QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Badge, Card, Field } from "@/components/admin/ui";
import { requireStaff, type Profile } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { addMember, changeRole, removeMember, resetTwoStep } from "./actions";

export const metadata = { title: "Team access" };

export default async function TeamAccess() {
  const { supabase, user } = await requireStaff("admin");
  const { data } = await supabase.from("profiles").select("id, email, full_name, role, created_at").order("created_at");
  const members = (data ?? []) as (Profile & { created_at: string })[];
  // Who has set up two-step login (an authenticator app on their phone).
  const db = getSupabaseAdmin();
  const twoStep = new Map<string, boolean>(
    await Promise.all(
      members.map(async (m) => {
        const res = db ? await db.auth.admin.mfa.listFactors({ userId: m.id }) : null;
        return [m.id, Boolean(res?.data?.factors?.some((f) => f.status === "verified"))] as [string, boolean];
      }),
    ),
  );

  return (
    <>
      <AdminHeader
        title="Team access"
        intro="Who can sign in to this dashboard. Only admins see this page. Everyone signs in with their password and a 6-digit code from an authenticator app on their phone; new members set it up the first time they sign in."
      />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <Card className="p-0! overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {members.map((m) => {
              const me = m.id === user.id;
              return (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <p className="font-bold text-navy-950">
                      {m.full_name || m.email} {me && <span className="text-sm font-normal text-slate-500">(you)</span>}
                    </p>
                    <p className="truncate text-sm text-slate-600">{m.email}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <Badge tone={twoStep.get(m.id) ? "green" : "gray"}>{twoStep.get(m.id) ? "Two-step on" : "Two-step not set up"}</Badge>
                    <Badge tone={m.role === "admin" ? "gold" : "blue"}>{m.role === "admin" ? "Admin" : "Editor"}</Badge>
                    {!me && (
                      <>
                        <QuickAction
                          action={changeRole}
                          fields={{ id: m.id, role: m.role === "admin" ? "editor" : "admin" }}
                          label={m.role === "admin" ? "Make editor" : "Make admin"}
                          confirm={m.role === "admin" ? `Change ${m.email} to editor?` : `Give ${m.email} full admin access?`}
                        />
                        {twoStep.get(m.id) && (
                          <QuickAction
                            action={resetTwoStep}
                            fields={{ id: m.id }}
                            label="Reset two-step"
                            confirm={`Reset two-step login for ${m.email}? Use this if they lost or changed their phone. They'll scan a new QR code the next time they sign in.`}
                          />
                        )}
                        <QuickAction
                          action={removeMember}
                          fields={{ id: m.id }}
                          label="Remove"
                          confirm={`Remove ${m.email}? Their login will be deleted and they won't be able to sign in.`}
                          className="text-sm font-bold text-red-600 hover:underline"
                        />
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <h2 className="text-xl font-extrabold">Add a team member</h2>
          <p className="mt-1 mb-5 text-sm text-slate-600">
            <strong>Editors</strong> manage events, editions, announcements and site content, and can view registrations. <strong>Admins</strong> can also manage team access and cancel or delete registrations.
          </p>
          <ActionForm action={addMember} submit="Give access" resetOnSuccess>
            <Field label="Name" htmlFor="full_name">
              <input id="full_name" name="full_name" required className="field" />
            </Field>
            <Field label="Email" htmlFor="email">
              <input id="email" name="email" type="email" required className="field" />
            </Field>
            <Field label="Role" htmlFor="role">
              <select id="role" name="role" defaultValue="editor" className="field">
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
            <Field label="Temporary password" htmlFor="password" hint="At least 10 characters. Share it with them privately; they can change it under My account.">
              <input id="password" name="password" type="text" required minLength={10} autoComplete="off" className="field" />
            </Field>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
