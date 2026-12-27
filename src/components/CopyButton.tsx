"use client";

import { useEffect, useState } from "react";

/** Copies a number (MoMo or bank account) and says "Copied" for a moment. */
export function CopyButton({ value, label, dark }: { value: string; label: string; dark?: boolean }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(t);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value.replace(/\s/g, "")); // without spaces, ready to paste in a banking app
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={state === "idle" ? `Copy ${label}` : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center rounded-full border-2 px-4 font-sans text-sm font-bold transition-colors ${
        dark ? "border-white/60 text-white hover:bg-white hover:text-navy-950" : "border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white"
      }`}
    >
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Couldn't copy" : "Copy"}</span>
    </button>
  );
}
