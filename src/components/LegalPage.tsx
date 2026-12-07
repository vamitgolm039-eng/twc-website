import { PageHero } from "./PageHero";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} />
      <section className="py-16">
        <div className="container-x max-w-3xl space-y-5 text-slate-700 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-extrabold">
          <p className="rounded-xl bg-gold-500/15 p-4 text-sm text-navy-950">
            TODO: This is placeholder text. Please review it (ideally with a lawyer) and replace it with your own.
          </p>
          {children}
        </div>
      </section>
    </>
  );
}
