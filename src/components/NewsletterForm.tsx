"use client";

import { useState } from "react";

export function NewsletterForm({ variant = "light", className = "" }: { variant?: "light" | "dark"; className?: string }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      setState("done");
      setMsg("You're on the list. God bless you!");
      form.reset();
    } catch (err) {
      setState("error");
      setMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  const dark = variant === "dark";
  return (
    <form onSubmit={onSubmit} className={className} noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`nl-${variant}`} className="sr-only">
          Email address
        </label>
        <input
          id={`nl-${variant}`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="Your email address"
          className={`field ${dark ? "border-white/20 bg-white/10 text-white placeholder:text-white/50" : ""}`}
        />
        <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
        <button type="submit" disabled={state === "loading"} className="btn-primary shrink-0">
          {state === "loading" ? "Joining…" : "Subscribe"}
        </button>
      </div>
      <p role="status" className={`mt-2 min-h-5 text-sm ${state === "error" ? "text-red-400" : dark ? "text-sky-300" : "text-royal-700"}`}>
        {msg}
      </p>
    </form>
  );
}
