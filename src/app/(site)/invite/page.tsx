import type { Metadata } from "next";
import { FrameMaker, type FrameEdition } from "@/components/FrameMaker";
import { InviteMaker, type InviteEvent } from "@/components/InviteMaker";
import { PageHero, SectionHeading } from "@/components/PageHero";
import { getEditions, getNextEvent } from "@/lib/content";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Share TWC",
  description: "Make your own invitation card for The Worship Convocation, or put a TWC frame on your photo from the night, and share it on your status.",
  alternates: { canonical: "/invite" },
};

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Accra" }).format(new Date(iso));

export default async function SharePage() {
  const [ev, editions] = await Promise.all([getNextEvent(), getEditions()]);
  const event: InviteEvent = ev
    ? {
        heading: ev.theme || ev.title,
        lines: [ev.startsAt ? fmt(ev.startsAt) : "Date to be announced", ev.timeLabel, ev.venue].filter(Boolean),
        upcoming: true,
      }
    : {
        heading: "The Worship Convocation",
        lines: ["An all-night gathering of worship & prayer", "Next date coming soon · Accra"],
        upcoming: false,
      };
  const frames: FrameEdition[] = [
    ...(ev ? [{ label: ev.title, theme: ev.theme || ev.title, tag: "THE WORSHIP CONVOCATION" }] : []),
    ...editions.map((e) => ({ label: `${e.theme} (TWC'${String(e.year).slice(2)})`, theme: e.theme, tag: `THE WORSHIP CONVOCATION · TWC'${String(e.year).slice(2)}` })),
  ];

  return (
    <>
      <PageHero
        eyebrow="Share TWC"
        title="Bring someone to the altar"
        intro="Make your own card for your WhatsApp or Instagram status: an invitation before the night, or an “I was there” frame for your photo after it."
        image="/images/gallery/2025/praise-with-handkerchiefs.jpg"
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#invite" className="btn-primary">Make an invitation</a>
          <a href="#frame" className="btn-outline">“I was there” photo frame</a>
        </div>
      </PageHero>
      <section id="invite" className="scroll-mt-24 py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Invitation card" title="Invite a friend" intro="Type your name, add a photo if you like, and download your card." />
          <div className="mt-10">
            <InviteMaker event={event} url={site.url} />
          </div>
        </div>
      </section>
      <section id="frame" className="scroll-mt-24 border-t border-slate-100 bg-mist py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading eyebrow="Photo frame" title="I was at the altar" intro="Add a TWC frame to your photo from the night and share it." />
          <div className="mt-10">
            <FrameMaker editions={frames} />
          </div>
        </div>
      </section>
    </>
  );
}
