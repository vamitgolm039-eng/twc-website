"use client";

import { useSubmit } from "./useSubmit";

export function TestimonyForm({ years }: { years: number[] }) {
  const { state, error, submit, reset } = useSubmit("/api/testimony");

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-sky-400/40 bg-sky-100 p-6 text-navy-950">
        <h3 className="text-xl font-extrabold">Thank you for sharing! 🙌</h3>
        <p className="mt-2">Your testimony has been received. Once the team has read it, it will appear on this page.</p>
        <button type="button" onClick={reset} className="btn-ghost mt-4">Share another</button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => submit(e)} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="t-name" className="label">Your name *</label>
        <input id="t-name" name="name" required maxLength={80} autoComplete="name" className="field" />
        <p className="mt-1.5 text-xs text-slate-500">Shown with your testimony. First name is fine.</p>
      </div>
      <div>
        <label htmlFor="t-email" className="label">Email *</label>
        <input id="t-email" name="email" type="email" required autoComplete="email" className="field" />
        <p className="mt-1.5 text-xs text-slate-500">Never shown. Only so we can reach you.</p>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="t-edition" className="label">Which convocation?</label>
        <select id="t-edition" name="edition" defaultValue="" className="field">
          <option value="">Not tied to one convocation</option>
          {years.map((y) => (
            <option key={y} value={y}>TWC {y}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="t-body" className="label">Your testimony *</label>
        <textarea id="t-body" name="body" required minLength={20} maxLength={3000} rows={7} className="field resize-y" placeholder="What did God do for you?" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="t-video" className="label">Video testimony <span className="font-normal text-slate-500">(optional)</span></label>
        <input id="t-video" name="video" type="url" maxLength={300} placeholder="Link to your video on YouTube, Instagram, TikTok or Google Drive" className="field" />
        <p className="mt-1.5 text-xs text-slate-500">Recorded a short video? Post it (or upload it to Google Drive and share the link) and paste the link here.</p>
      </div>
      <label className="flex items-start gap-3 sm:col-span-2">
        <input type="checkbox" name="consent" required className="mt-1 size-4 accent-royal-600" />
        <span className="text-sm text-slate-600">I agree that The Worship Convocation may share my testimony and first name on its website and social media.</span>
      </label>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "loading"} className="btn-primary w-full sm:w-auto">
          {state === "loading" ? "Sending…" : "Share my testimony"}
        </button>
      </div>
    </form>
  );
}
