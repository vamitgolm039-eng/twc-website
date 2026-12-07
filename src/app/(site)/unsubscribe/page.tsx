import type { Metadata } from "next";
import Link from "next/link";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { unsubscribe } from "./actions";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false, follow: false } };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Shows only part of the address, so a forwarded link doesn't reveal someone's full email.
const mask = (email: string) => {
  const [user, domain] = email.split("@");
  return `${user.slice(0, 2)}${"•".repeat(Math.max(1, Math.min(6, user.length - 2)))}@${domain}`;
};

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string; done?: string }> }) {
  const { t, done } = await searchParams;
  const db = getSupabaseAdmin();
  const sub =
    db && t && UUID.test(t)
      ? ((await db.from("subscribers").select("email, unsubscribed_at").eq("unsubscribe_token", t).maybeSingle()).data as { email: string; unsubscribed_at: string | null } | null)
      : null;

  return (
    <section className="smoke flex min-h-[60vh] items-center">
      <div className="container-x py-20">
        <div className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-2xl sm:p-10">
          {!sub ? (
            <>
              <h1 className="text-2xl font-black text-navy-950">Unsubscribe</h1>
              <p className="mt-3 text-slate-600">
                Use the unsubscribe link at the bottom of one of our emails. If it doesn&apos;t work, email{" "}
                <a href="mailto:theworshipconvocation@gmail.com" className="font-semibold text-royal-700">theworshipconvocation@gmail.com</a> and we&apos;ll remove you.
              </p>
            </>
          ) : done || sub.unsubscribed_at ? (
            <>
              <h1 className="text-2xl font-black text-navy-950">You&apos;re unsubscribed</h1>
              <p className="mt-3 text-slate-600">{mask(sub.email)} won&apos;t receive our newsletter any more. You can sign up again at any time at the bottom of any page.</p>
              <Link href="/" className="btn-primary mt-6">Back to the website</Link>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-black text-navy-950">Unsubscribe from our emails?</h1>
              <p className="mt-3 text-slate-600">{mask(sub.email)} will stop receiving news about upcoming convocations.</p>
              <form action={unsubscribe} className="mt-6">
                <input type="hidden" name="t" value={t} />
                <button type="submit" className="btn-primary">Yes, unsubscribe me</button>
              </form>
              <Link href="/" className="mt-4 inline-block text-sm font-semibold text-royal-700 hover:underline">No, keep me subscribed</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
