"use client";

import { useState } from "react";

export function useSubmit(endpoint: string) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>, extra: Record<string, unknown> | (() => Promise<Record<string, unknown>>) = {}) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const data: Record<string, unknown> = typeof extra === "function" ? {} : { ...extra };
    fd.forEach((v, k) => {
      if (!k.endsWith("[]")) data[k] = v;
    });
    // Single checkboxes become true/false; groups named like "units[]" become a list of the ticked values.
    form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((c) => {
      if (c.name.endsWith("[]")) {
        const key = c.name.slice(0, -2);
        const list = (data[key] as string[] | undefined) ?? [];
        data[key] = c.checked ? [...list, c.value] : list;
      } else data[c.name] = c.checked;
    });
    setState("loading");
    setError("");
    try {
      if (typeof extra === "function") Object.assign(data, await extra()); // e.g. upload a file first
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Something went wrong. Please try again.");
      setState("done");
      form.reset();
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  return { state, error, submit, reset: () => setState("idle") };
}
