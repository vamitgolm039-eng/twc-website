import type { Metadata } from "next";
import { FeedbackForm } from "@/components/FeedbackForm";
import { PageHero } from "@/components/PageHero";
import { getEditions, getNextEvent } from "@/lib/content";

export const metadata: Metadata = {
  title: "How was your night?",
  description: "Tell The Worship Convocation team about your night: what touched you and what we can do better.",
  alternates: { canonical: "/feedback" },
};

export default async function FeedbackPage() {
  const [editions, next] = await Promise.all([getEditions(), getNextEvent()]);
  // The convocation that just happened first: the next event if its date has passed, then past editions.
  const justHappened = next?.startsAt && new Date(next.startsAt) < new Date() ? [next.title] : [];
  const options = [...justHappened, ...editions.map((e) => `${e.theme} (TWC'${String(e.year).slice(2)})`)];

  return (
    <>
      <PageHero
        eyebrow="Feedback"
        title="How was your night?"
        intro="Two minutes of your feedback helps us prepare a better convocation next time. You can stay anonymous."
        image="/images/gallery/2025/praise-with-handkerchiefs.jpg"
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 p-6 shadow-sm sm:p-10">
            <FeedbackForm editions={options} />
          </div>
        </div>
      </section>
    </>
  );
}
