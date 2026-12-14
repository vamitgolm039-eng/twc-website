"use client";

import { useState } from "react";

// "How do I get there?" in one place: directions, a ride, or the address to paste on WhatsApp.
export function GetThere({ venue, query }: { venue: string; query?: string }) {
  const [copied, setCopied] = useState(false);
  const q = encodeURIComponent(query || venue);
  const links = [
    { href: `https://www.google.com/maps/dir/?api=1&destination=${q}`, label: "Directions (Google Maps)" },
    { href: `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${q}`, label: "Book an Uber" },
  ];
  return (
    <div className="mt-6 rounded-2xl bg-mist p-5">
      <p className="eyebrow">Get there</p>
      <p className="mt-2 text-sm text-slate-600">{venue}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {links.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-ghost">
            {l.label}
          </a>
        ))}
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(venue);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="px-2 text-sm font-semibold text-royal-700 underline underline-offset-4"
        >
          {copied ? "Address copied" : "Copy address (for Bolt or a trotro mate)"}
        </button>
      </div>
    </div>
  );
}
