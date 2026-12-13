import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, QuickAction } from "@/components/admin/ActionForm";
import { AdminHeader, Card, Check, Field } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import type { GalleryRow } from "@/lib/content";
import { deleteItem, updateItem } from "../actions";
import { galleryTagOptions } from "../seed";

export const metadata = { title: "Edit gallery item" };

export default async function EditGalleryItem({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireStaff();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data } = await supabase.from("gallery_items").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const r = data as GalleryRow;
  const tags = await galleryTagOptions(supabase);
  if (!tags.some((t) => t.id === r.tag)) tags.unshift({ id: r.tag, label: r.tag });

  return (
    <>
      <Link href={`/admin/gallery?tag=${r.tag}`} className="text-sm font-semibold text-royal-700 hover:underline">← Gallery</Link>
      <div className="mt-3">
        <AdminHeader title={r.type === "image" ? "Edit photo" : "Edit clip"} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <Card className="p-3!">
          {r.type === "youtube" && r.youtube_id ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${r.youtube_id}`} title={r.alt} allowFullScreen className={`w-full rounded-2xl ${r.h > r.w ? "aspect-[9/16]" : "aspect-video"}`} />
          ) : r.type === "video" ? (
            <video src={r.src} poster={r.poster ?? undefined} controls className="w-full rounded-2xl" />
          ) : (
            <Image src={r.src} alt={r.alt} width={r.w} height={r.h} sizes="(min-width:1024px) 40vw, 100vw" className="h-auto w-full rounded-2xl" />
          )}
        </Card>
        <Card>
          <ActionForm action={updateItem.bind(null, r.id)} submit="Save">
            <Field label="Caption" htmlFor="alt" hint="Describes the picture for people using screen readers, and shows in the full-screen view.">
              <textarea id="alt" name="alt" rows={2} maxLength={200} defaultValue={r.alt} className="field" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Belongs to" htmlFor="tag" hint="Also shows on that edition's page.">
                <select id="tag" name="tag" defaultValue={r.tag} className="field">
                  {tags.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </Field>
              <Field label="Position" htmlFor="sort" hint="Lower numbers show first.">
                <input id="sort" name="sort" type="number" step="1" defaultValue={r.sort} className="field" />
              </Field>
            </div>
            {r.type === "image" && <Check name="featured" label="Show on the Home page" defaultChecked={r.featured} hint="The first chosen photo appears on Home, beside “Who we are”." />}
            {r.type !== "image" && <input type="hidden" name="featured" value="" />}
            <Check name="published" label="Show on the website" defaultChecked={r.published} />
          </ActionForm>
          <div className="mt-6 border-t border-slate-100 pt-5 text-right">
            <QuickAction action={deleteItem} fields={{ id: r.id }} label="Delete from gallery" confirm="Delete this from the gallery? This can't be undone." className="text-sm font-bold text-red-600 hover:underline" />
          </div>
        </Card>
      </div>
    </>
  );
}
