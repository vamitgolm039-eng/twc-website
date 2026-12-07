import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { sendReset } from "../../auth-actions";

export default function ForgotPage() {
  return (
    <>
      <p className="eyebrow">Team dashboard</p>
      <h1 className="mt-2 text-2xl font-black text-navy-950">Reset your password</h1>
      <p className="mt-2 text-slate-600">We&apos;ll email you a link to choose a new password.</p>
      <ActionForm action={sendReset} submit="Send reset link" pending="Sending…" className="mt-6 grid gap-5" submitClassName="btn-primary w-full">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="username" className="field" />
        </div>
      </ActionForm>
      <p className="mt-6 text-center text-sm">
        <Link href="/admin/login" className="font-semibold text-royal-700 hover:underline">Back to sign in</Link>
      </p>
    </>
  );
}
