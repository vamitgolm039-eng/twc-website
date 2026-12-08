import { ActionForm } from "@/components/admin/ActionForm";
import { AdminHeader, Card } from "@/components/admin/ui";
import { requireStaff, twoStepRequired } from "@/lib/auth";
import { resetMyTwoStep, signOut, updatePassword } from "../../auth-actions";

export const metadata = { title: "My account" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { profile } = await requireStaff();
  const { reset } = await searchParams;
  return (
    <>
      <AdminHeader title="My account" />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <dl className="grid gap-4">
            <div>
              <dt className="text-sm font-bold text-slate-500 uppercase">Name</dt>
              <dd className="text-navy-950">{profile.full_name || "—"}</dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-slate-500 uppercase">Email</dt>
              <dd className="text-navy-950">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-slate-500 uppercase">Role</dt>
              <dd className="text-navy-950 capitalize">
                {profile.role}
                <span className="block text-sm text-slate-500 normal-case">
                  {profile.role === "admin" ? "Full access, including team access and registrations." : "Can manage events, editions, announcements and site content, and view registrations."}
                </span>
              </dd>
            </div>
          </dl>
          <form action={signOut} className="mt-6">
            <button type="submit" className="btn-ghost">Sign out</button>
          </form>
        </Card>
        <Card>
          <h2 className="text-xl font-extrabold">{reset ? "Choose a new password" : "Change password"}</h2>
          <p className="mt-1 mb-5 text-sm text-slate-600">At least 10 characters. A short phrase is easier to remember.</p>
          <ActionForm action={updatePassword} submit="Update password" resetOnSuccess>
            <div>
              <label htmlFor="password" className="label">New password</label>
              <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className="field" />
            </div>
            <div>
              <label htmlFor="confirm" className="label">Repeat new password</label>
              <input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className="field" />
            </div>
          </ActionForm>
        </Card>
        {twoStepRequired() && (
        <Card className="lg:col-span-2">
          <h2 className="text-xl font-extrabold">Two-step login</h2>
          <p className="mt-1 text-sm text-slate-600">
            <strong className="text-emerald-700">On.</strong> You sign in with your password and a 6-digit code from the authenticator app on your phone. Got a new phone? Set it up again here
            while you still have this session.
          </p>
          <form action={resetMyTwoStep} className="mt-4">
            <button type="submit" className="btn-ghost">Set up on a new phone</button>
          </form>
        </Card>
        )}
      </div>
    </>
  );
}
