import type { Impact } from "@/lib/content";

/** "Our impact so far": live numbers. Empty numbers are left out. */
export function ImpactBand({ impact, convocations, outreaches, prayers }: { impact: Impact; convocations: number; outreaches: number; prayers: number }) {
  const stats = [
    [String(convocations), convocations === 1 ? "Convocation" : "Convocations"],
    [impact.worshippers, "Worshippers"],
    [outreaches ? String(outreaches) : "", outreaches === 1 ? "Outreach" : "Outreaches"],
    [impact.volunteers, "Volunteers"],
    [impact.given, "Given to those in need"],
    [prayers >= 10 ? prayers.toLocaleString("en-GB") : "", "Prayers prayed"],
  ].filter(([n]) => n);

  return (
    <section aria-label="Our impact so far" className="bg-navy-950 py-12 text-white sm:py-14">
      <div className="container-x">
        <p className="eyebrow text-center">Our impact so far</p>
        <dl className="mt-6 flex flex-wrap justify-center gap-x-10 gap-y-6 text-center sm:gap-x-16">
          {stats.map(([n, l]) => (
            <div key={l} className="min-w-28">
              <dt className="sr-only">{l}</dt>
              <dd className="font-serif text-4xl font-semibold text-gold-400 sm:text-5xl">{n}</dd>
              <dd className="mt-1 text-xs font-bold tracking-widest text-white/70 uppercase">{l}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
