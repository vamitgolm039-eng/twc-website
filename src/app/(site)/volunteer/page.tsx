import type { Metadata } from "next";
import Image from "next/image";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { VolunteerForm } from "@/components/VolunteerForm";
import { getTeam } from "@/lib/content";

export const metadata: Metadata = {
  title: "Volunteer",
  description: "Serve at The Worship Convocation: join the band, production, protocol, ushering, health, media, publicity, prayer or communications teams.",
  alternates: { canonical: "/volunteer" },
};

export default async function VolunteerPage() {
  const team = await getTeam();
  return (
    <>
      <PageHero
        eyebrow="Volunteer"
        title="Serve at the altar"
        intro="Every convocation is carried by young people who give their gifts and their nights to serve God and His people. There's a place for you."
        image="/images/gallery/2025/laid-out-in-his-presence.jpg"
      >
        <a href="#join" className="btn-primary mt-8">Sign up to serve</a>
      </PageHero>

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <SectionHeading eyebrow="Why serve" title="More than a role on the night" />
            <ul className="mt-6 space-y-4 text-lg text-slate-700">
              {[
                "Use your gifts for the Kingdom: music, media, care, organisation, prayer.",
                "Grow with an interdenominational family of young believers.",
                "Be part of a night where lives are touched by God.",
                "No experience needed for most teams. We'll train you.",
              ].map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="mt-2.5 size-2 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
                  {x}
                </li>
              ))}
            </ul>
            <p className="mt-6 font-display font-bold text-sky-400">“Serve one another humbly in love.” (Galatians 5:13)</p>
          </div>
          <Image src="/images/gallery/journey/worship-convocation-tee.jpg" alt="A volunteer in a Worship Convocation T-shirt" width={554} height={398} sizes="(min-width:1024px) 50vw, 100vw" className="w-full rounded-3xl object-cover" />
        </div>
      </section>

      <section id="join" className="scroll-mt-24 bg-mist py-16 sm:py-24">
        <div className="container-x">
          <div className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
            <p className="eyebrow">Join a team</p>
            <h2 className="mt-2 text-3xl font-extrabold">Sign up to volunteer</h2>
            <p className="mt-2 mb-8 text-slate-600">Tell us where you&apos;d like to serve. The team lead will contact you before the next convocation.</p>
            <VolunteerForm units={team.map(({ name, description }) => ({ name, description }))} />
          </div>
        </div>
      </section>
    </>
  );
}
