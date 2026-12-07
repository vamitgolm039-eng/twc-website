import Link from "next/link";
import { notFound } from "next/navigation";
import { QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Card } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import type { EditionRow } from "@/lib/content";
import { deleteEdition, saveEdition } from "../actions";
import { seedEditions } from "../seed";
import { EditionForm } from "../EditionForm";

export const metadata = { title: "Edit edition" };

export default async function EditEdition({ params }: { params: Promise<{ year: string }> }) {
  const { supabase, profile } = await requireStaff();
  const year = Number((await params).year);
  if (!Number.isInteger(year)) notFound();
  await seedEditions(supabase);
  const { data } = await supabase.from("editions").select("*").eq("year", year).maybeSingle();
  if (!data) notFound();
  const e = data as EditionRow;

  return (
    <>
      <Link href="/admin/editions" className="text-sm font-semibold text-royal-700 hover:underline">← All editions</Link>
      <div className="mt-3">
        <AdminHeader
          title={`${e.theme} (${e.year})`}
          actions={e.published && <Link href={`/editions/${e.year}`} target="_blank" className="btn-ghost">View on site ↗</Link>}
        />
      </div>
      <Card>
        <EditionForm action={saveEdition.bind(null, e.year)} edition={e} isNew={false} />
      </Card>
      {e.videos.length > 0 && (
        <p className="mt-4 text-sm text-slate-500">
          This edition also shows {e.videos.length} short video{e.videos.length === 1 ? "" : "s"} stored with the website. They stay as they are.
        </p>
      )}
      {profile.role === "admin" && (
        <div className="mt-6 flex justify-end">
          <QuickAction
            action={deleteEdition}
            fields={{ year: String(e.year) }}
            label="Delete this edition"
            confirm={`Delete the ${e.year} edition (${e.theme})? Its page will disappear from the website.`}
            className="text-sm font-bold text-red-600 hover:underline"
          />
        </div>
      )}
    </>
  );
}
