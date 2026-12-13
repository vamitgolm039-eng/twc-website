"use client";

import { useSubmit } from "./useSubmit";

import { regionChoices } from "@/data/regions";

const sources = ["Instagram", "TikTok", "YouTube", "Facebook", "WhatsApp", "Radio / TV", "A friend", "My church", "Other"];

export function RegistrationForm({ eventSlug, eventTitle }: { eventSlug: string; eventTitle: string }) {
  const { state, error, submit, reset } = useSubmit("/api/register");

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-sky-400/40 bg-sky-100 p-6 text-navy-950">
        <h3 className="text-xl font-extrabold">You&apos;re registered! 🙌</h3>
        <p className="mt-2">
          Thank you for registering for <strong>{eventTitle}</strong>. A confirmation will arrive in your email shortly. Check
          your spam folder if you don&apos;t see it.
        </p>
        <button type="button" onClick={reset} className="btn-ghost mt-4">
          Register someone else
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => submit(e, { eventSlug })} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="r-name" className="label">Full name *</label>
        <input id="r-name" name="name" required autoComplete="name" className="field" />
      </div>
      <div>
        <label htmlFor="r-email" className="label">Email *</label>
        <input id="r-email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="r-phone" className="label">Phone *</label>
        <input id="r-phone" name="phone" type="tel" required autoComplete="tel" placeholder="e.g. 024 000 0000" className="field" />
      </div>
      <div>
        <label htmlFor="r-church" className="label">Church / organisation <span className="font-normal text-slate-500">(optional)</span></label>
        <input id="r-church" name="church" autoComplete="organization" className="field" />
      </div>
      <div>
        <label htmlFor="r-region" className="label">Where are you coming from?</label>
        <select id="r-region" name="region" className="field" defaultValue="">
          <option value="" disabled>Choose your region</option>
          {regionChoices.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="r-source" className="label">How did you hear about us?</label>
        <select id="r-source" name="source" className="field" defaultValue="">
          <option value="" disabled>Choose one</option>
          {sources.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <label className="flex items-start gap-3 text-sm sm:col-span-2">
        <input type="checkbox" name="newsletter" className="mt-0.5 size-5 shrink-0 accent-sky-400" />
        <span>Yes, add me to The Worship Convocation mailing list for news and future events. You can unsubscribe at any time.</span>
      </label>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{error}</p>
      )}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "loading"} className="btn-primary w-full sm:w-auto">
          {state === "loading" ? "Registering…" : "Register for free"}
        </button>
      </div>
    </form>
  );
}
