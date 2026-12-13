import { GHANA_VIEWBOX, ghanaRegions } from "@/data/ghana-regions";
import { OUTSIDE_GHANA } from "@/data/regions";

/** "Who's coming": Ghana's regions shaded by how many people registered from each. Only totals are shown, never names. */
export function GhanaMap({ counts, tone = "light" }: { counts: Record<string, number>; tone?: "light" | "dark" }) {
  const max = Math.max(1, ...ghanaRegions.map((r) => counts[r.name] ?? 0));
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const regionsWith = ghanaRegions.filter((r) => (counts[r.name] ?? 0) > 0).length;
  const abroad = counts[OUTSIDE_GHANA] ?? 0;
  const dark = tone === "dark";
  const top = [...ghanaRegions].map((r) => ({ name: r.name, n: counts[r.name] ?? 0 })).filter((r) => r.n > 0).sort((a, b) => b.n - a.n);
  if (abroad) top.push({ name: OUTSIDE_GHANA, n: abroad });

  return (
    <div className="grid items-center gap-8 md:grid-cols-[minmax(0,22rem)_1fr]">
      <svg viewBox={GHANA_VIEWBOX} role="img" aria-label={`Map of Ghana: registrations from ${regionsWith} of 16 regions`} className="mx-auto w-full max-w-xs md:max-w-none">
        {ghanaRegions.map((r) => {
          const n = counts[r.name] ?? 0;
          const t = n ? 0.3 + 0.7 * Math.sqrt(n / max) : 0;
          return (
            <path
              key={r.name}
              d={r.d}
              fill={n ? `rgba(245,166,35,${t.toFixed(2)})` : dark ? "rgba(255,255,255,0.06)" : "#e3f1ff"}
              stroke={dark ? "rgba(255,255,255,0.35)" : "#ffffff"}
              strokeWidth={1.2}
              strokeLinejoin="round"
            >
              <title>{`${r.name}: ${n} ${n === 1 ? "person" : "people"}`}</title>
            </path>
          );
        })}
        {ghanaRegions.map((r) => {
          const n = counts[r.name] ?? 0;
          if (!n) return null;
          const rad = 9 + Math.min(9, String(n).length * 3);
          return (
            <g key={r.name} transform={`translate(${r.x} ${r.y})`}>
              <circle r={rad} fill="#06123f" stroke="#ffbe4d" strokeWidth={2} />
              <text textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize={rad > 12 ? 10 : 11} fontWeight={800} fontFamily="system-ui, sans-serif">
                {n}
              </text>
            </g>
          );
        })}
      </svg>
      <div>
        <p className={`font-serif text-5xl font-semibold ${dark ? "text-white" : "text-navy-950"}`}>{total.toLocaleString("en-GB")}</p>
        <p className={`mt-1 ${dark ? "text-white/75" : "text-slate-600"}`}>
          registered from {regionsWith} of Ghana&apos;s 16 regions{abroad ? ` and ${abroad} from outside Ghana` : ""}.
        </p>
        {top.length > 0 && (
          <ol className="mt-6 grid gap-2">
            {top.slice(0, 8).map((r) => (
              <li key={r.name} className="flex items-center gap-3 text-sm">
                <span className={`w-28 shrink-0 font-semibold ${dark ? "text-white" : "text-navy-950"}`}>{r.name}</span>
                <span className={`h-2.5 flex-1 overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-mist"}`}>
                  <span className="block h-full rounded-full bg-gold-500" style={{ width: `${Math.max(4, (r.n / top[0].n) * 100)}%` }} />
                </span>
                <span className={`w-10 text-right font-bold ${dark ? "text-white/80" : "text-slate-600"}`}>{r.n}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
