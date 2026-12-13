"use client";

import { useState } from "react";
import { ImageUpload } from "./ImageUpload";

type Row = { key: number; name: string; photo: string };
let nextKey = 1;

/** Editable list of ministers, each with an optional photo. Submitted as JSON in `field` ("ministers_json" by default). */
export function MinisterRows({
  initial,
  folder,
  field = "ministers_json",
  addLabel = "+ Add minister",
}: {
  initial: { name: string; photo: string }[];
  folder: string;
  field?: string;
  addLabel?: string;
}) {
  const [rows, setRows] = useState<Row[]>(() => initial.map((r) => ({ ...r, key: nextKey++ })));
  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const copy = [...rs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  return (
    <div>
      <input type="hidden" name={field} value={JSON.stringify(rows.filter((r) => r.name.trim()).map(({ name, photo }) => ({ name: name.trim(), photo })))} />
      <ol className="grid gap-3">
        {rows.map((r, i) => (
          <li key={r.key} className="grid gap-3 rounded-2xl border border-slate-200 p-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
            <input
              aria-label={`Minister ${i + 1} name`}
              value={r.name}
              onChange={(e) => update(r.key, { name: e.target.value })}
              placeholder="Minister's name"
              className="field"
            />
            <ImageUpload compact folder={folder} defaultValue={r.photo} onChange={(photo) => update(r.key, { photo })} />
            <div className="flex gap-1 text-sm">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg px-2 py-1 hover:bg-mist disabled:opacity-30" aria-label="Move up">↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} className="rounded-lg px-2 py-1 hover:bg-mist disabled:opacity-30" aria-label="Move down">↓</button>
              <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} className="rounded-lg px-2 py-1 font-semibold text-red-600 hover:bg-red-50">Remove</button>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setRows((rs) => [...rs, { key: nextKey++, name: "", photo: "" }])} className="btn-ghost mt-3 px-4! py-2! text-sm">
        {addLabel}
      </button>
      <p className="mt-2 text-xs text-slate-500">Ministers with a photo appear as cards; the rest appear as name tags. Use ↑ ↓ to set the order.</p>
    </div>
  );
}
