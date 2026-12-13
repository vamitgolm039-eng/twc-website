"use client";

import { useState } from "react";
import type { Activity } from "@/data/events";
import { ImageUpload } from "./ImageUpload";

type Row = Activity & { key: number };
let nextKey = 1;
const kinds: Activity["kind"][] = ["Outreach", "Donation", "Visit", "Programme"];
const blank = (): Row => ({ key: nextKey++, kind: "Outreach", title: "", date: "", place: "", summary: "", image: "", href: "/outreach" });

/** Editable list of outreaches and donations, newest first on the website. Submitted as JSON in "outreach_json". */
export function OutreachRows({ initial }: { initial: Activity[] }) {
  const [rows, setRows] = useState<Row[]>(() => initial.map((r) => ({ ...r, key: nextKey++ })));
  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- drop the on-screen key before saving
  const value = rows.filter((r) => r.title.trim()).map(({ key: _key, ...r }) => ({ ...r, title: r.title.trim() }));

  return (
    <div>
      <input type="hidden" name="outreach_json" value={JSON.stringify(value)} />
      {rows.length === 0 && <p className="mb-3 text-sm text-slate-500">No outreaches yet. The section is hidden on the Events page until you add one.</p>}
      <ol className="grid gap-4">
        {rows.map((r, i) => (
          <li key={r.key} className="grid gap-4 rounded-2xl border border-slate-200 p-4 md:grid-cols-[1fr_auto]">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-semibold text-navy-950 sm:col-span-2">
                Title *
                <input value={r.title} onChange={(e) => update(r.key, { title: e.target.value })} placeholder="e.g. Donation to The Potter's Village" maxLength={120} className="field" />
              </label>
              <label className="grid gap-1 text-sm font-semibold text-navy-950">
                Type
                <select value={r.kind} onChange={(e) => update(r.key, { kind: e.target.value as Activity["kind"] })} className="field">
                  {kinds.map((k) => <option key={k}>{k}</option>)}
                </select>
              </label>
              <label className="grid gap-1 text-sm font-semibold text-navy-950">
                Date *
                <input type="date" value={r.date} onChange={(e) => update(r.key, { date: e.target.value })} className="field" />
              </label>
              <label className="grid gap-1 text-sm font-semibold text-navy-950 sm:col-span-2">
                Place
                <input value={r.place} onChange={(e) => update(r.key, { place: e.target.value })} placeholder="e.g. Ada Foah Basic School" maxLength={160} className="field" />
              </label>
              <label className="grid gap-1 text-sm font-semibold text-navy-950 sm:col-span-2">
                What happened
                <textarea rows={3} value={r.summary} onChange={(e) => update(r.key, { summary: e.target.value })} maxLength={600} className="field" />
              </label>
              <label className="grid gap-1 text-sm font-semibold text-navy-950 sm:col-span-2">
                Link (optional)
                <input value={r.href ?? ""} onChange={(e) => update(r.key, { href: e.target.value })} placeholder="/outreach" className="field" />
              </label>
            </div>
            <div className="flex flex-col items-start gap-3">
              <ImageUpload label="Photo *" folder="outreach" defaultValue={r.image} onChange={(image) => update(r.key, { image })} />
              <button type="button" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} className="rounded-lg px-2 py-1 text-sm font-semibold text-red-600 hover:bg-red-50">
                Remove
              </button>
              <span className="text-xs text-slate-400">#{i + 1}</span>
            </div>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setRows((rs) => [blank(), ...rs])} className="btn-ghost mt-4 px-4! py-2! text-sm">
        + Add outreach or donation
      </button>
      <p className="mt-2 text-xs text-slate-500">The website lists them newest first, by date.</p>
    </div>
  );
}
