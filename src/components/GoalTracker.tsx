import Image from "next/image";
import Link from "next/link";
import type { OutreachGoal } from "@/data/site";

const fmtDay = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" }).format(new Date(iso));

// Progress bar for the current outreach goal. Renders nothing when no goal is active.
export function GoalTracker({ goal: g, tone = "light" }: { goal: OutreachGoal; tone?: "light" | "dark" }) {
  if (!g.active || !g.target) return null;
  const pct = Math.min(100, Math.round((g.given / g.target) * 100));
  const left = Math.max(0, g.target - g.given);
  const dark = tone === "dark";

  return (
    <div className={`overflow-hidden rounded-3xl ${dark ? "border border-white/10 bg-white/5 text-white" : "border border-slate-200 bg-white shadow-sm"}`}>
      <div className="grid sm:grid-cols-[0.8fr_1.2fr]">
        <div className="relative min-h-48">
          {g.image && <Image src={g.image} alt="" fill sizes="(min-width:640px) 35vw, 100vw" className="object-cover" />}
          <span className="absolute top-4 left-4 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">Current outreach goal</span>
        </div>
        <div className="p-6 sm:p-8">
          <h3 className={`text-2xl font-extrabold ${dark ? "text-white" : "text-navy-950"}`}>{g.title}</h3>
          <p className={`mt-2 ${dark ? "text-white/75" : "text-slate-600"}`}>{g.description}</p>

          <div className="mt-6 flex items-end justify-between gap-4">
            <p className="font-serif text-5xl font-semibold leading-none">
              {g.given}
              <span className={`ml-2 font-sans text-base font-semibold ${dark ? "text-white/60" : "text-slate-500"}`}>
                of {g.target} {g.unit}
              </span>
            </p>
            <p className="font-display text-2xl font-black text-gold-500">{pct}%</p>
          </div>
          <div
            className={`mt-3 h-4 overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-mist"}`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={g.target}
            aria-valuenow={g.given}
            aria-label={`${g.given} of ${g.target} ${g.unit} given`}
          >
            <div className="goal-fill h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-400" style={{ width: `${pct}%` }} />
          </div>
          <p className={`mt-3 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
            {left > 0 ? `${left} ${g.unit} to go` : "Goal reached. Thank you!"}{g.costPerUnit ? ` · GH₵ ${g.costPerUnit} fills one` : ""}{g.deadline ? ` · by ${fmtDay(g.deadline)}` : ""}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/give" className="btn-gold">Give towards it</Link>
            <Link href="/partners#enquire" className={dark ? "btn-outline" : "btn-ghost"}>Donate items</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
