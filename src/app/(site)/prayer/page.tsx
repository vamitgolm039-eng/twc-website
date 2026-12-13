import type { Metadata } from "next";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { PrayerForm } from "@/components/PrayerForm";
import { PrayerWall } from "@/components/PrayerWall";
import { getPrayers } from "@/lib/content";

export const metadata: Metadata = {
  title: "Prayer Wall",
  description: "Share a prayer request with The Worship Convocation community and pray for others. Every request is prayed over by the team.",
  alternates: { canonical: "/prayer" },
};

export default async function PrayerPage() {
  const prayers = await getPrayers();
  const total = prayers.reduce((n, p) => n + p.prayed_count, 0);

  return (
    <>
      <PageHero
        eyebrow="Prayer Wall"
        title="Carry one another's burdens"
        intro="Share what you're trusting God for, and pray for others. Every request is prayed over by the TWC team."
        image="/images/gallery/2025/altar-call-black-and-white.jpg"
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#ask" className="btn-primary">Share a prayer request</a>
          <a href="#wall" className="btn-outline">Pray for others</a>
        </div>
        {total > 0 && <p className="mt-6 text-sm font-semibold text-white/80">{total.toLocaleString("en-GB")} prayers prayed on this wall so far.</p>}
      </PageHero>

      <section id="wall" className="scroll-mt-24 bg-mist py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="The wall" title="Pray with us" intro="Tap “I prayed” when you've prayed, so they know they're not alone. (Galatians 6:2)" />
          <div className="mt-10">
            <PrayerWall prayers={prayers} />
          </div>
        </div>
      </section>

      <section id="ask" className="scroll-mt-24 py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionHeading eyebrow="Ask for prayer" title="You don't have to carry it alone" />
            <p className="mt-4 text-slate-600">
              Requests appear on the wall after the team reads them. You can stay anonymous. If it&apos;s private, leave the name empty and keep details general.
            </p>
            <blockquote className="mt-6 border-l-4 border-gold-500 pl-5 text-lg text-navy-900 italic">
              “The prayer of a righteous person has great power as it is working.”
              <span className="mt-1 block text-sm font-semibold text-sky-400 not-italic">James 5:16</span>
            </blockquote>
          </div>
          <div className="rounded-3xl border border-slate-200 p-6 shadow-sm sm:p-8">
            <PrayerForm />
          </div>
        </div>
      </section>
    </>
  );
}
