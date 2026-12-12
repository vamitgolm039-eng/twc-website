"use client";

import { useSubmit } from "./useSubmit";

// The contact page covers everything except partnership; the partners page uses variant="partner",
// which only offers partnership (in cash or in kind) and needs a phone number.
const contactSubjects = ["General enquiry", "Ministering at TWC", "Volunteering", "Feedback on a convocation", "Prayer request", "Media", "Other"];
const partnerSubjects = ["Partnership: cash", "Partnership: in kind"];

export function ContactForm({ variant = "contact" }: { variant?: "contact" | "partner" }) {
  const partner = variant === "partner";
  const subjects = partner ? partnerSubjects : contactSubjects;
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
        <label htmlFor="c-phone" className="label">
          Phone{partner ? " / WhatsApp *" : ""} {!partner && <span className="font-normal text-slate-500">(optional)</span>}
        </label>
        <input id="c-phone" name="phone" type="tel" required={partner} minLength={partner ? 7 : undefined} autoComplete="tel" className="field" />
      </div>
      <div>
        <label htmlFor="c-subject" className="label">{partner ? "How would you like to partner? *" : "Subject"}</label>
        <select id="c-subject" name="subject" className="field" defaultValue={subjects[0]}>
          {subjects.map((x) => (
            <option key={x} value={x}>{partner ? (x.endsWith("cash") ? "In cash (money)" : "In kind (items, services, equipment)") : x}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-message" className="label">{partner ? "Tell us about your partnership *" : "Message *"}</label>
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
