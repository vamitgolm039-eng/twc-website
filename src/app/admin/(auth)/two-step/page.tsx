import { redirect } from "next/navigation";
import { loadSession } from "@/lib/auth";
import { signOut } from "../../auth-actions";
import { TwoStepForm } from "./TwoStepForm";

export const metadata = { title: "Two-step login" };

const safeNext = (n?: string) => (n && n.startsWith("/admin") && !n.startsWith("//") ? n : "/admin");

export default async function TwoStepPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const s = await loadSession();
  if (s.state === "signed-out") redirect("/admin/login");
  if (s.state === "no-role") redirect("/admin/login?error=no-access");
  const next = safeNext((await searchParams).next);
  if (s.twoStep === "ok") redirect(next);

  return (
    <>
      <p className="eyebrow">Two-step login</p>
      <h1 className="mt-2 text-2xl font-black text-navy-950">{s.twoStep === "setup" ? "Protect your account" : "Enter your code"}</h1>
      <TwoStepForm mode={s.twoStep} next={next} email={s.staff.profile.email} />
      <form action={signOut} className="mt-6 text-center">
        <button type="submit" className="text-sm font-semibold text-slate-500 hover:text-navy-950 hover:underline">
          Sign out
        </button>
      </form>
    </>
  );
}
