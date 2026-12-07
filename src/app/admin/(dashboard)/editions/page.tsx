import Image from "next/image";
import Link from "next/link";
import { AdminHeader, Badge, Card, Flash } from "@/components/admin/ui";
import { ordinal } from "@/data/editions";
import { requireStaff } from "@/lib/auth";
import type { EditionRow } from "@/lib/content";
import { seedEditions } from "./seed";

export const metadata = { title: "Editions" };

export default async function EditionsAdmin({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { supabase } = await requireStaff();
  const { msg } = await searchParams;
  const seeded = await seedEditions(supabase);
  const { data, error } = await supabase.from("editions").select("year, number, theme, scripture, flyer, published, ministers, highlights").order("year", { ascending: false });
  const rows = (data ?? []) as Pick<EditionRow, "year" | "number" | "theme" | "scripture" | "flyer" | "published" | "ministers" | "highlights">[];

  return (
    <>
      <AdminHeader
        title="Editions"
        intro="Every convocation so far. Each one has its own page on the website with ministers, highlights and videos."
        actions={<Link href="/admin/editions/new" className="btn-primary">+ New edition</Link>}
      />
      <Flash code={seeded ? "imported" : msg} />
      {error && <Card className="mb-6"><p className="font-semibold text-red-700">Couldn&apos;t load editions: {error.message}</p></Card>}
      <ul className="grid gap-4 sm:grid-cols-2">
        {rows.map((e) => (
          <li key={e.year}>
            <Link href={`/admin/editions/${e.year}`} className="group flex gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
              <div className="relative h-28 w-22 shrink-0 overflow-hidden rounded-xl bg-navy-950">
                {e.flyer && <Image src={e.flyer} alt="" fill sizes="88px" className="object-cover object-top" />}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="gold">{e.year}</Badge>
                  {!e.published && <Badge>Hidden</Badge>}
                </div>
                <h2 className="mt-2 text-lg font-extrabold text-navy-950 group-hover:underline">{e.theme}</h2>
                <p className="text-sm text-slate-600">{ordinal(e.number)} convocation · {e.scripture}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {e.ministers.length} minister{e.ministers.length === 1 ? "" : "s"} · {e.highlights.length ? `${e.highlights.length} highlights` : "No highlights yet"}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
