import Link from "next/link";
import { AdminHeader, Card } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import type { EventRow } from "@/lib/content";
import { saveEdition } from "../actions";
import { seedEditions } from "../seed";
import { EditionForm, type EditionDraft } from "../EditionForm";

export const metadata = { title: "New edition" };

export default async function NewEdition({ searchParams }: { searchParams: Promise<{ fromEvent?: string }> }) {
  const { supabase } = await requireStaff();
  const { fromEvent } = await searchParams;
  await seedEditions(supabase);
  const { data: latest } = await supabase.from("editions").select("year, number").order("year", { ascending: false }).limit(1).maybeSingle();

  let ev: EventRow | null = null;
  if (fromEvent && /^[0-9a-f-]{36}$/i.test(fromEvent)) {
    const { data } = await supabase.from("events").select("*").eq("id", fromEvent).maybeSingle();
    ev = data as EventRow | null;
  }
  const date = ev?.starts_at ? ev.starts_at.slice(0, 10) : "";
  const draft: EditionDraft = {
    year: date ? Number(date.slice(0, 4)) : (latest?.year ?? new Date().getFullYear()) + 1,
    number: (latest?.number ?? 0) + 1,
    theme: ev?.theme || "",
    scripture: ev?.scripture ?? "",
    tagline: ev?.tagline ?? "",
    date,
    time_label: ev?.time_label ?? "",
    venue: ev?.venue ?? "",
    summary: ev?.description ?? "",
    flyer: ev?.flyer ?? "",
    ministers: ev?.ministers ?? [],
    also_ministering: [],
    minister_photos: {},
    highlights: [],
    videos: [],
    youtube: [],
    published: true,
  };

  return (
    <>
      <Link href="/admin/editions" className="text-sm font-semibold text-royal-700 hover:underline">← All editions</Link>
      <div className="mt-3">
        <AdminHeader title="New edition" intro={ev ? `Filled in from “${ev.title}”. Check the details, then add highlights and videos.` : "Add a convocation to the journey."} />
      </div>
      <Card>
        <EditionForm action={saveEdition.bind(null, null)} edition={draft} isNew />
      </Card>
    </>
  );
}
