"use client";

import { useState } from "react";
import { useSubmit } from "./useSubmit";

function Stars({ name, label, required }: { name: string; label: string; required?: boolean }) {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const lit = hover || value;
  return (
    <fieldset>
      <legend className="label">
        {label}
        {required ? " *" : ""}
      </legend>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} onMouseEnter={() => setHover(n)} className={`cursor-pointer text-4xl leading-none transition-colors ${n <= lit ? "text-gold-500" : "text-slate-300"}`}>
            <input type="radio" name={name} value={n} required={required} onChange={() => setValue(n)} className="peer sr-only" aria-label={`${n} out of 5`} />
            <span className="rounded peer-focus-visible:outline-2 peer-focus-visible:outline-royal-600">★</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FeedbackForm({ editions }: { editions: string[] }) {
  const { state, error, submit, reset } = useSubmit("/api/feedback");

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-sky-400/40 bg-sky-100 p-6 text-navy-950">
        <h3 className="text-xl font-extrabold">Thank you! 🙏</h3>
        <p className="mt-2">Your feedback goes straight to the team and helps us prepare an even better convocation next time.</p>
        <button type="button" onClick={reset} className="btn-ghost mt-4">Send more feedback</button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => submit(e)} className="grid gap-6">
      <div>
        <label htmlFor="f-edition" className="label">Which convocation?</label>
        <select id="f-edition" name="edition" defaultValue={editions[0] ?? ""} className="field">
          {editions.map((e) => (
            <option key={e}>{e}</option>
          ))}
        </select>
      </div>
      <Stars name="overall" label="Overall, how was the night?" required />
      <div className="grid gap-6 sm:grid-cols-3">
        <Stars name="worship" label="Worship" />
        <Stars name="word" label="The Word" />
        <Stars name="organisation" label="Organisation & venue" />
      </div>
      <fieldset>
        <legend className="label">Would you come again, and bring a friend?</legend>
        <div className="flex flex-wrap gap-2">
          {["Yes", "Maybe", "No"].map((v) => (
            <label key={v} className="cursor-pointer rounded-full border-2 border-slate-200 px-5 py-2 font-bold text-navy-950 has-[:checked]:border-royal-600 has-[:checked]:bg-sky-100">
              <input type="radio" name="again" value={v} className="sr-only" />
              {v}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="f-best" className="label">What touched you most?</label>
        <textarea id="f-best" name="best" rows={3} maxLength={1500} className="field resize-y" />
      </div>
      <div>
        <label htmlFor="f-improve" className="label">What could we do better?</label>
        <textarea id="f-improve" name="improve" rows={3} maxLength={1500} className="field resize-y" placeholder="Sound, seating, timing, refreshments, anything" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="f-name" className="label">Name <span className="font-normal text-slate-500">(optional)</span></label>
          <input id="f-name" name="name" maxLength={80} autoComplete="name" className="field" />
        </div>
        <div>
          <label htmlFor="f-email" className="label">Email <span className="font-normal text-slate-500">(optional)</span></label>
          <input id="f-email" name="email" type="email" autoComplete="email" className="field" />
          <p className="mt-1.5 text-xs text-slate-500">Only if you&apos;d like a reply.</p>
        </div>
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      <div>
        <button type="submit" disabled={state === "loading"} className="btn-primary w-full sm:w-auto">
          {state === "loading" ? "Sending…" : "Send feedback"}
        </button>
      </div>
    </form>
  );
}
