import Image from "next/image";
import Link from "next/link";
import { ActionForm, QuickAction } from "@/components/admin/ActionForm";
import { GalleryUploader } from "@/components/admin/GalleryUploader";
import { AdminHeader, Badge, Card, Field, Flash } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { isSharpEnough, type GalleryRow } from "@/lib/content";
import { addPhotos, addYoutube, toggleItem } from "./actions";
import { galleryTagOptions, seedGallery } from "./seed";

export const metadata = { title: "Gallery" };

export default async function GalleryAdmin({ searchParams }: { searchParams: Promise<{ tag?: string; msg?: string }> }) {
  const { supabase } = await requireStaff();
  const { tag: tagParam, msg } = await searchParams;
  const seeded = await seedGallery(supabase);
  const tags = await galleryTagOptions(supabase);
  const { data } = await supabase.from("gallery_items").select("*").order("sort").order("created_at").limit(2000);
  const all = (data ?? []) as GalleryRow[];
  const tag = tags.some((t) => t.id === tagParam) ? tagParam! : "all";
  const rows = tag === "all" ? all : all.filter((r) => r.tag === tag);
  const featuredCount = all.filter((r) => r.featured && r.type === "image").length;

  return (
    <>
      <AdminHeader
        title="Gallery"
        intro={<>Photos and clips on the Gallery page and on each edition&apos;s page. Tick <strong>Home</strong> on up to 8 photos to choose the ones shown on the Home page ({featuredCount} chosen). Photos smaller than 900 pixels are marked <strong>Hidden: too blurry</strong> and don&apos;t show on the website; upload the original, full-size files.</>}
      />
      <Flash code={seeded ? "imported" : msg} />

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-5 text-xl font-extrabold">Add photos</h2>
          <GalleryUploader tags={tags} defaultTag={tag === "all" ? tags[0]?.id ?? "outreach" : tag} action={addPhotos} />
        </Card>
        <Card>
          <h2 className="mb-5 text-xl font-extrabold">Add a YouTube clip</h2>
          <ActionForm action={addYoutube} submit="Add clip" resetOnSuccess>
            <Field label="YouTube link" htmlFor="link">
              <input id="link" name="link" required placeholder="https://youtube.com/shorts/…" className="field" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Add to" htmlFor="yt-tag">
                <select id="yt-tag" name="tag" defaultValue={tag === "all" ? tags[0]?.id : tag} className="field">
                  {tags.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </Field>
              <Field label="Shape" htmlFor="shape">
                <select id="shape" name="shape" className="field">
                  <option value="tall">Short (vertical)</option>
                  <option value="wide">Video (horizontal)</option>
                </select>
              </Field>
            </div>
            <Field label="Caption" htmlFor="alt">
              <input id="alt" name="alt" maxLength={200} placeholder="e.g. Live at The Altar" className="field" />
            </Field>
          </ActionForm>
        </Card>
      </div>

      <nav aria-label="Filter" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ id: "all", label: "All" }, ...tags].map((t) => (
          <Link
            key={t.id}
            href={t.id === "all" ? "/admin/gallery" : `/admin/gallery?tag=${t.id}`}
            className={`shrink-0 rounded-full border-2 px-4 py-1.5 text-sm font-bold ${tag === t.id ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 bg-white text-navy-900 hover:border-navy-900"}`}
          >
            {t.label} <span className="opacity-60">{t.id === "all" ? all.length : all.filter((r) => r.tag === t.id).length}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <Card className="text-center"><p className="text-slate-600">Nothing here yet. Add photos or a clip above.</p></Card>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {rows.map((r) => {
            const thumb = r.type === "video" ? (r.poster ?? r.src) : r.src;
            return (
              <li key={r.id} className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${r.published ? "border-slate-200" : "border-dashed border-slate-300 opacity-60"}`}>
                <Link href={`/admin/gallery/${r.id}`} className="relative block aspect-square bg-navy-950">
                  <Image src={thumb} alt={r.alt} fill sizes="(min-width:1280px) 18vw, (min-width:640px) 30vw, 50vw" className="object-cover" />
                  <span className="absolute top-2 left-2 flex flex-wrap gap-1">
                    {r.type !== "image" && <Badge tone="blue">{r.type === "youtube" ? "YouTube" : "Video"}</Badge>}
                    {r.featured && <Badge tone="gold">Home</Badge>}
                    {!r.published && <Badge>Hidden</Badge>}
                    {r.published && !isSharpEnough(r) && <Badge>Hidden: too blurry</Badge>}
                  </span>
                </Link>
                <div className="p-3">
                  <p className="line-clamp-1 text-xs text-slate-600" title={r.alt}>{r.alt || "No caption"}</p>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                    {r.type === "image" && (
                      <QuickAction action={toggleItem} fields={{ id: r.id, field: "featured", value: String(!r.featured) }} label={r.featured ? "Remove from Home" : "Show on Home"} className="font-bold text-royal-700 hover:underline" />
                    )}
                    <QuickAction action={toggleItem} fields={{ id: r.id, field: "published", value: String(!r.published) }} label={r.published ? "Hide" : "Show"} className="font-bold text-slate-600 hover:underline" />
                    <Link href={`/admin/gallery/${r.id}`} className="font-bold text-slate-600 hover:underline">Edit</Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
