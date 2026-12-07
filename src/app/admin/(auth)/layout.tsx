import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { title: "Team sign in", robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="smoke flex min-h-dvh flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mx-auto mb-8 flex w-fit items-center gap-3">
          <Image src="/images/brand/logo.png" alt="" width={56} height={56} className="size-14" />
          <span className="font-display text-lg leading-tight font-black text-white">
            The Worship
            <br />
            Convocation
          </span>
        </Link>
        <div className="rounded-3xl bg-white p-7 shadow-2xl sm:p-9">{children}</div>
      </div>
    </main>
  );
}
