"use client";

import { useEffect, useState } from "react";

const NAMES: Record<string, string> = { f: "F · EB Garamond + DM Sans", j: "J · DM Serif Display + Work Sans" };

/** Small switcher shown only while previewing a font (?font=f or ?font=j). Remove once a font is chosen. */
export default function FontPreview() {
  const [font, setFont] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setFont(document.documentElement.getAttribute("data-font"));
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-font"] });
    return () => obs.disconnect();
  }, []);
  if (!font || !NAMES[font]) return null;

  const pick = (f: string | null) => {
    if (f) {
      localStorage.setItem("twc-font", f);
      document.documentElement.setAttribute("data-font", f);
    } else {
      localStorage.removeItem("twc-font");
      document.documentElement.removeAttribute("data-font");
    }
  };

  return (
    <div className="fixed bottom-3 left-3 z-50 flex flex-wrap items-center gap-1.5 rounded-full bg-navy-950/90 px-3 py-1.5 text-xs text-white shadow-lg backdrop-blur">
      <span className="font-semibold">Font {NAMES[font]}</span>
      {["f", "j"].filter((f) => f !== font).map((f) => (
        <button key={f} onClick={() => pick(f)} className="rounded-full bg-white/15 px-2 py-0.5 hover:bg-white/25">
          Try {f.toUpperCase()}
        </button>
      ))}
      <button onClick={() => pick(null)} className="rounded-full bg-white/15 px-2 py-0.5 hover:bg-white/25">
        Current font
      </button>
    </div>
  );
}
