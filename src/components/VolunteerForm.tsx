"use client";

import { useSubmit } from "./useSubmit";

export function VolunteerForm({ units }: { units: { name: string; description: string }[] }) {
  const { state, error, submit, reset } = useSubmit("/api/volunteer");

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-sky-400/40 bg-sky-100 p-6 text-navy-950">
        <h3 className="text-xl font-extrabold">Thank you for offering to serve! 🙌</h3>
        <p className="mt-2">We&apos;ve emailed you a confirmation. Someone from the team will contact you before the next convocation.</p>
        <button type="button" onClick={reset} className="btn-ghost mt-4">Sign up someone else</button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => submit(e)} className="grid gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="v-name" className="label">Full name *</label>
        <input id="v-name" name="name" required autoComplete="name" className="field" />
      </div>
      <div>
        <label htmlFor="v-email" className="label">Email *</label>
        <input id="v-email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="v-phone" className="label">Phone / WhatsApp *</label>
        <input id="v-phone" name="phone" type="tel" required autoComplete="tel" className="field" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="v-church" className="label">Church <span className="font-normal text-slate-500">(optional)</span></label>
        <input id="v-church" name="church" className="field" />
      </div>
      <fieldset className="sm:col-span-2">
        <legend className="label">Where would you like to serve? * <span className="font-normal text-slate-500">Choose one or more</span></legend>
        <div className="mt-1 grid gap-2 sm:grid-cols-2">
          {units.map((u) => (
            <label key={u.name} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 has-[:checked]:border-royal-600 has-[:checked]:bg-sky-100/60">
              <input type="checkbox" name="units[]" value={u.name} className="mt-1 size-4 accent-royal-600" />
              <span>
                <span className="block font-semibold text-navy-950">{u.name}</span>
                <span className="block text-xs text-slate-500">{u.description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="sm:col-span-2">
        <label htmlFor="v-exp" className="label">Skills or experience <span className="font-normal text-slate-500">(optional)</span></label>
        <textarea id="v-exp" name="experience" rows={4} maxLength={2000} className="field resize-y" placeholder="e.g. I play keys, I've ushered at church for two years, I'm a nurse…" />
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "loading"} className="btn-primary w-full sm:w-auto">
          {state === "loading" ? "Sending…" : "Sign me up"}
        </button>
      </div>
    </form>
  );
}
