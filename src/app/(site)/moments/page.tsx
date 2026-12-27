import type { Metadata } from "next";
import Link from "next/link";
import { type Moment, MomentsWall } from "@/components/MomentsWall";
import { PageHero } from "@/components/PageHero";
import data from "@/data/moments.json";
import { getEditions } from "@/lib/content";

export const metadata: Metadata = {
  title: "Find yourself",
  description: "Photos from The Worship Convocation. Find yourself, save your photo and send it to a friend.",
  alternates: { canonical: "/moments" },
};

export default async function MomentsPage() {
  // Newest year first ("26-…" before "25-…"); within a year the order stays as it is in the file.
  const moments = (data as Moment[]).toSorted((a, b) => Number(b[0].slice(0, 2)) - Number(a[0].slice(0, 2)));
  const editions = await getEditions();
  const years = ["26", "25", "24", "23"].map((id) => {
    const e = editions.find((x) => String(x.year) === `20${id}`);
    return { id, label: e ? `20${id} · ${e.theme}` : `20${id}` };
  });
  return (
    <>
      <PageHero eyebrow="Every face" title="Were you there? Find yourself." intro="Photos from our convocations. Tap one to see it full screen, save it or send it to a friend." image="/images/hero/worship-lights.jpg" />
      <section className="py-10 sm:py-14">
        <div className="container-x">
          <MomentsWall moments={moments} years={years} />
          <p className="mt-10 text-center text-slate-600">
            Prefer not to have your photo here?{" "}
            <Link href="/contact" className="font-bold text-royal-700 underline">Tell us</Link> and we will take it down.
          </p>
        </div>
      </section>
    </>
  );
}
