"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="smoke flex min-h-[60vh] items-center">
      <div className="container-x py-24 text-center">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="mt-3 text-4xl font-black text-white">We couldn&apos;t load this page</h1>
        <p className="mt-4 text-white/75">Please try again. If it keeps happening, call 053 885 0032.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">Try again</button>
          <Link href="/" className="btn-outline">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
