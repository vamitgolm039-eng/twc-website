import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { requireStaff } from "@/lib/auth";
import { syncBrevoUnsubscribes } from "@/lib/brevo-sync";
import { signOut } from "../auth-actions";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s | TWC Dashboard" }, robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { supabase, profile } = await requireStaff();
  await syncBrevoUnsubscribes(); // people who left using Gmail's own "Unsubscribe" button
  const [unread, pending, prayers] = await Promise.all([
    supabase.from("inbox").select("id", { count: "exact", head: true }).eq("read", false),
    supabase.from("testimonies").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("prayer_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const withCount = (label: string, n: number | null) => (n ? `${label} (${n})` : label);
  const items = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/events", label: "Events" },
    { href: "/admin/registrations", label: "Registrations" },
    { href: "/admin/inbox", label: withCount("Inbox", unread.count) },
    { href: "/admin/editions", label: "Editions" },
    { href: "/admin/gallery", label: "Gallery" },
    { href: "/admin/outreach", label: "Outreach" },
    { href: "/admin/testimonies", label: withCount("Testimonies", pending.count) },
    { href: "/admin/prayer", label: withCount("Prayer wall", prayers.count) },
    { href: "/admin/announcements", label: "Announcements" },
    { href: "/admin/newsletter", label: "Newsletter" },
    { href: "/admin/content", label: "Site content" },
    ...(profile.role === "admin" ? [{ href: "/admin/team", label: "Team access" }, { href: "/admin/activity", label: "Activity" }] : []),
    { href: "/admin/account", label: "My account" },
  ];

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-mist lg:flex-row">
      <aside className="smoke shrink-0 px-4 py-4 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-64 lg:flex-col lg:px-5 lg:py-7">
        <div className="mb-4 flex items-center justify-between gap-3 lg:mb-8">
          <Link href="/admin" className="flex items-center gap-3">
            <Image src="/images/brand/logo.png" alt="" width={40} height={40} className="size-10" />
            <span className="font-display text-sm leading-tight font-black">
              TWC
              <br />
              Dashboard
            </span>
          </Link>
          <Link href="/" target="_blank" className="text-xs font-semibold text-sky-300 hover:underline lg:hidden">
            View site ↗
          </Link>
        </div>
        <AdminNav items={items} />
        <div className="mt-auto hidden border-t border-white/10 pt-5 text-sm lg:block">
          <p className="truncate font-semibold">{profile.full_name || profile.email}</p>
          <p className="text-white/60 capitalize">{profile.role}</p>
          <div className="mt-3 flex items-center gap-4">
            <Link href="/" target="_blank" className="font-semibold text-sky-300 hover:underline">
              View site ↗
            </Link>
            <form action={signOut}>
              <button type="submit" className="font-semibold text-white/70 hover:text-white">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>
      <AutoRefresh seconds={20} />
      <main id="main" className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
