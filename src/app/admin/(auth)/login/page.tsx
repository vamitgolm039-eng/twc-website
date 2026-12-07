import Link from "next/link";
import { ActionForm } from "@/components/admin/ActionForm";
import { signIn } from "../../auth-actions";

const errors: Record<string, string> = {
  "no-access": "This account doesn't have dashboard access yet. Ask a TWC admin to add you under Team access.",
  link: "That link has expired or was opened on a different device. Request a new one below.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <p className="eyebrow">Team dashboard</p>
      <h1 className="mt-2 text-2xl font-black text-navy-950">Sign in</h1>
      {sp.error && errors[sp.error] && <p className="mt-4 rounded-xl bg-gold-400/20 p-3 text-sm font-semibold text-navy-950">{errors[sp.error]}</p>}
      <ActionForm action={signIn} submit="Sign in" pending="Signing in…" className="mt-6 grid gap-5" submitClassName="btn-primary w-full">
        <input type="hidden" name="next" value={sp.next ?? ""} />
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required autoComplete="username" className="field" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
        </div>
      </ActionForm>
      <p className="mt-6 text-center text-sm">
        <Link href="/admin/forgot" className="font-semibold text-royal-700 hover:underline">Forgot your password?</Link>
      </p>
    </>
  );
}
