import { PageHero } from "./PageHero";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} />
      <section className="py-16">
        <div className="container-x max-w-3xl space-y-5 text-slate-700 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-extrabold">
          {/* TODO (for the TWC team): this is starter text. Review it, ideally with a lawyer, and adjust as needed. */}
          <p className="text-sm text-slate-500">Last updated: December 2026</p>
          {children}
        </div>
      </section>
    </>
  );
}
