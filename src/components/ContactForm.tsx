"use client";

import { useSubmit } from "./useSubmit";

export function ContactForm({ defaultSubject = "General enquiry" }: { defaultSubject?: string }) {
  const { state, error, submit, reset } = useSubmit("/api/contact");

  if (state === "done") {
    return (
      <div role="status" className="rounded-2xl border border-sky-400/40 bg-sky-100 p-6 text-navy-950">
        <h3 className="text-xl font-extrabold">Message sent</h3>
        <p className="mt-2">Thank you for reaching out. Someone from the team will get back to you soon.</p>
        <button type="button" onClick={reset} className="btn-ghost mt-4">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => submit(e)} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="c-name" className="label">Your name *</label>
        <input id="c-name" name="name" required autoComplete="name" className="field" />
      </div>
      <div>
        <label htmlFor="c-email" className="label">Email *</label>
        <input id="c-email" name="email" type="email" required autoComplete="email" className="field" />
      </div>
      <div>
        <label htmlFor="c-phone" className="label">Phone <span className="font-normal text-slate-500">(optional)</span></label>
        <input id="c-phone" name="phone" type="tel" autoComplete="tel" className="field" />
      </div>
      <div>
        <label htmlFor="c-subject" className="label">Subject</label>
        <select id="c-subject" name="subject" className="field" defaultValue={defaultSubject}>
          <option>General enquiry</option>
          <option>Sponsorship / partnership</option>
          <option>Ministering at TWC</option>
          <option>Volunteering</option>
          <option>Feedback on a convocation</option>
          <option>Prayer request</option>
          <option>Media</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-message" className="label">Message *</label>
        <textarea id="c-message" name="message" required rows={6} className="field resize-y" />
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{error}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={state === "loading"} className="btn-primary w-full sm:w-auto">
          {state === "loading" ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
