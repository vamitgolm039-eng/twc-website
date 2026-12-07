"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

type Added = { src: string; w: number; h: number; alt: string };
type Result = { error?: string; ok?: string } | null;

const MAX_SIDE = 2400;

/** Shrinks big phone photos before upload so the gallery stays fast. Returns the file to upload and its size. */
async function prepare(file: File): Promise<{ blob: Blob; w: number; h: number; ext: string }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
    bmp.close();
    return { blob: file, w, h, ext: (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") };
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Couldn't process image"))), "image/jpeg", 0.85));
  return { blob, w, h, ext: "jpg" };
}

const toAlt = (name: string) =>
  name
    .replace(/\.[^.]+$/, "")
    .replace(/^(img|dsc|pxl|photo|image)[-_ ]?\d+.*$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();

export function GalleryUploader({
  tags,
  defaultTag,
  action,
}: {
  tags: { id: string; label: string }[];
  defaultTag: string;
  action: (tag: string, items: Added[]) => Promise<Result>;
}) {
  const router = useRouter();
  const [tag, setTag] = useState(defaultTag);
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<string>("");
  const [result, setResult] = useState<Result>(null);
  const busy = progress !== "";

  async function upload() {
    setResult(null);
    const supabase = getSupabaseBrowser();
    const added: Added[] = [];
    const failed: string[] = [];
    for (const [i, file] of files.entries()) {
      setProgress(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const { blob, w, h, ext } = await prepare(file);
        const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "photo";
        const path = `gallery/${tag}/${Date.now()}-${i}-${base}.${ext}`;
        const { error } = await supabase.storage.from("media").upload(path, blob, { cacheControl: "31536000", contentType: blob.type || "image/jpeg" });
        if (error) throw error;
        added.push({ src: supabase.storage.from("media").getPublicUrl(path).data.publicUrl, w, h, alt: toAlt(file.name) });
      } catch {
        failed.push(file.name);
      }
    }
    setProgress(added.length ? "Saving…" : "");
    const res = added.length ? await action(tag, added) : null;
    setProgress("");
    setFiles([]);
    const failNote = failed.length ? ` Couldn't upload: ${failed.join(", ")}.` : "";
    setResult(res?.error ? res : { ...(res ?? {}), ...(failed.length ? { error: (res?.ok ? "" : "Nothing was uploaded.") + failNote } : {}) });
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
        <div>
          <label htmlFor="up-tag" className="label">Add to</label>
          <select id="up-tag" value={tag} onChange={(e) => setTag(e.target.value)} className="field" disabled={busy}>
            {tags.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="up-files" className="label">Photos</label>
          <input
            id="up-files"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={(e) => setFiles([...(e.target.files ?? [])].filter((f) => f.type.startsWith("image/")))}
            className="field file:mr-3 file:rounded-full file:border-0 file:bg-navy-900 file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-white"
          />
        </div>
      </div>
      <p className="text-xs text-slate-500">Choose several at once. Large photos are resized automatically. You can add captions afterwards by opening each photo.</p>
      {result?.ok && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{result.ok}</p>}
      {result?.error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{result.error}</p>}
      <div>
        <button type="button" onClick={upload} disabled={busy || files.length === 0} className="btn-primary disabled:opacity-50">
          {busy ? progress : files.length ? `Upload ${files.length} photo${files.length === 1 ? "" : "s"}` : "Upload photos"}
        </button>
      </div>
    </div>
  );
}
