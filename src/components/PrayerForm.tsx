"use client";

import { useSubmit } from "./useSubmit";

export function PrayerForm() {
  const { state, error, submit, reset } = useSubmit("/api/prayer");

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-sky-400/40 bg-sky-100 p-6 text-navy-950">
        <h3 className="text-xl font-extrabold">We&apos;re standing with you 🙏</h3>
        <p className="mt-2">Your request has been received. The team will pray over it, and once it&apos;s reviewed it will appear on the wall so others can pray too.</p>
        <button type="button" onClick={reset} className="btn-ghost mt-4">Share another request</button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => submit(e)} className="grid gap-5">
      <div>
        <label htmlFor="p-name" className="label">Your name <span className="font-normal text-slate-500">(optional)</span></label>
        <input id="p-name" name="name" maxLength={60} autoComplete="given-name" placeholder="Leave empty to stay anonymous" className="field" />
      </div>
      <div>
        <label htmlFor="p-body" className="label">Your prayer request *</label>
        <textarea id="p-body" name="body" required minLength={10} maxLength={500} rows={5} className="field resize-y" placeholder="What would you like us to pray about?" />
        <p className="mt-1.5 text-xs text-slate-500">Up to 500 characters. Please don&apos;t include phone numbers or other private details.</p>
      </div>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="consent" required className="mt-1 size-4 accent-royal-600" />
        <span className="text-sm text-slate-600">I&apos;m happy for this request to appear on the Prayer Wall (after the team reviews it) so others can pray with me.</span>
      </label>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div>
        <button type="submit" disabled={state === "loading"} className="btn-primary w-full sm:w-auto">
          {state === "loading" ? "Sending…" : "Post my prayer request"}
        </button>
      </div>
    </form>
  );
}
