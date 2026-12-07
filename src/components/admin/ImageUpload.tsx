"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";

const MAX_MB = 10;

/** Uploads an image to Supabase Storage (bucket "media") and keeps its public URL in a hidden field. */
export function ImageUpload({
  name,
  label,
  defaultValue = "",
  folder,
  hint,
  onChange,
  compact = false,
}: {
  name?: string;
  label?: string;
  defaultValue?: string;
  folder: string;
  hint?: string;
  onChange?: (url: string) => void;
  compact?: boolean;
}) {
  const id = useId();
  const [url, setUrl] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (v: string) => {
    setUrl(v);
    onChange?.(v);
  };

  async function upload(file: File) {
    setError("");
    if (!file.type.startsWith("image/")) return setError("Please choose an image (JPG, PNG or WebP).");
    if (file.size > MAX_MB * 1024 * 1024) return setError(`That image is over ${MAX_MB} MB. Please use a smaller one.`);
    setBusy(true);
    try {
      const supabase = getSupabaseBrowser();
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40) || "image";
      const path = `${folder}/${Date.now()}-${base}.${ext}`;
      const { error: upErr } = await supabase.storage.from("media").upload(path, file, { cacheControl: "31536000", contentType: file.type });
      if (upErr) throw upErr;
      set(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
    } catch (e) {
      setError(e instanceof Error ? `Upload failed: ${e.message}` : "Upload failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const size = compact ? "size-14" : "size-28";
  return (
    <div>
      {label && <p className="label">{label}</p>}
      {name && <input type="hidden" name={name} value={url} />}
      <div className="flex items-center gap-4">
        <div className={`${size} relative shrink-0 overflow-hidden rounded-xl border border-dashed border-slate-300 bg-mist`}>
          {url ? (
            <Image src={url} alt="" fill unoptimized className="object-cover" />
          ) : (
            <span className="flex size-full items-center justify-center text-xs text-slate-400">{compact ? "Photo" : "No image"}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <label htmlFor={id} className={`btn-ghost cursor-pointer px-4! py-2! ${busy ? "pointer-events-none opacity-60" : ""}`}>
            {busy ? "Uploading…" : url ? "Replace" : "Upload"}
          </label>
          <input
            id={id}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
              e.target.value = "";
            }}
          />
          {url && (
            <button type="button" onClick={() => set("")} className="font-semibold text-red-600 hover:underline">
              Remove
            </button>
          )}
        </div>
      </div>
      {hint && !error && <p className="mt-2 text-xs text-slate-500">{hint}</p>}
      {error && <p className="mt-2 text-sm font-semibold text-red-600">{error}</p>}
    </div>
  );
}
