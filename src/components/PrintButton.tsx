"use client";

export function PrintButton({ className = "btn-ghost" }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      Save as PDF / print
    </button>
  );
}
