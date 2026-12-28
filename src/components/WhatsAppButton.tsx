"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";

const chat = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello TWC, I visited your website and I'd like to ask about ")}`;

const Icon = ({ className }: { className: string }) => (
  <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
    <path d="M16.04 3C9.02 3 3.3 8.7 3.3 15.72c0 2.24.59 4.43 1.7 6.36L3.2 29l7.1-1.86a12.7 12.7 0 0 0 5.74 1.37h.01c7.02 0 12.74-5.7 12.74-12.72C28.8 8.7 23.07 3 16.04 3Zm0 23.36h-.01a10.6 10.6 0 0 1-5.39-1.48l-.39-.23-4.21 1.1 1.12-4.1-.25-.42a10.55 10.55 0 0 1-1.62-5.6c0-5.85 4.77-10.6 10.65-10.6 2.84 0 5.51 1.1 7.52 3.11a10.52 10.52 0 0 1 3.11 7.5c0 5.85-4.77 10.62-10.53 10.62Zm5.83-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.72.16-.21.32-.83 1.04-1.01 1.25-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.89-1.78-2.21-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.72-1.73-.99-2.37-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66s1.15 3.09 1.31 3.3c.16.21 2.26 3.44 5.47 4.83.76.33 1.36.52 1.83.67.77.24 1.47.21 2.02.13.62-.09 1.89-.77 2.16-1.52.27-.74.27-1.38.19-1.52-.08-.13-.29-.21-.61-.37Z" />
  </svg>
);

/** On phones and tablets the button sits in the top bar, so it can never cover words on the page. */
export function WhatsAppInBar() {
  return (
    <a href={chat} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp" className="flex size-11 shrink-0 items-center justify-center rounded-full text-[#25D366] hover:bg-white/10 lg:hidden">
      <Icon className="size-7" />
    </a>
  );
}

/** On computers it floats in the corner. It steps aside while someone scrolls down to read, and comes back when they scroll up. */
export function WhatsAppButton() {
  const [away, setAway] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return; // ignore tiny movements
      setAway(y > last && y > 40);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={chat}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`group fixed right-6 bottom-6 z-30 hidden items-center gap-2 rounded-full bg-[#25D366] p-3 text-white shadow-xl transition duration-300 hover:scale-105 focus-visible:translate-y-0 focus-visible:opacity-100 motion-reduce:transition-none lg:flex print:hidden ${away ? "pointer-events-none translate-y-20 opacity-0" : ""}`}
    >
      <Icon className="size-7" />
      <span className="pr-1 font-display text-sm font-bold">Chat with us</span>
    </a>
  );
}
