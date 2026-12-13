import type { Metadata } from "next";
import { InviteMaker, type InviteEvent } from "@/components/InviteMaker";
import { PageHero } from "@/components/PageHero";
import { getNextEvent } from "@/lib/content";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Invite a friend",
  description: "Make your own invitation card for The Worship Convocation and share it on your WhatsApp or Instagram status.",
  alternates: { canonical: "/invite" },
};

const fmt = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Accra" }).format(new Date(iso));

export default async function InvitePage() {
  const ev = await getNextEvent();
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

  return (
    <>
      <PageHero
        eyebrow="Invite a friend"
        title="Bring someone to the altar"
        intro="Type your name, add a photo if you like, and get your own invitation card to post on your WhatsApp or Instagram status."
        image="/images/gallery/2025/praise-with-handkerchiefs.jpg"
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <InviteMaker event={event} url={site.url} />
        </div>
      </section>
    </>
  );
}
