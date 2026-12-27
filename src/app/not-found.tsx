import { getNextEvent } from "@/lib/content";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default async function NotFound() {
  const registerLabel = (await getNextEvent())?.registrationOpen ? "Register" : "Get notified";
  return (
    <>
      <Header registerLabel={registerLabel} />
      <main id="main" className="flex-1">
        <section className="smoke flex min-h-[60vh] items-center">
          <div className="container-x py-24 text-center">
            <p className="eyebrow">404</p>
            <h1 className="mt-3 text-4xl font-black text-white">This page isn&apos;t here</h1>
            <p className="mt-4 text-white/75">It may have moved, or it&apos;s coming soon.</p>
            <Link href="/" className="btn-primary mt-8">Back to home</Link>
          </div>
        </section>
      </main>
      <Footer registerLabel={registerLabel} />
    </>
  );
}
