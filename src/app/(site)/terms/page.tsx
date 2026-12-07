import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Terms of Use", description: "Terms for using The Worship Convocation website.", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Terms of Use">
      <p>This website is run by The Worship Convocation LBG (&quot;TWC&quot;). By using it, you agree to these terms.</p>

      <h2>Events</h2>
      <p>
        Entry to our convocations is free unless clearly stated otherwise. Registering helps us plan but doesn&apos;t guarantee a seat if the venue is full.
        Event details (dates, venues, times and ministers) may change; we&apos;ll do our best to tell registered attendees by email. Please follow the
        instructions of ushers, protocol and security on the night, and take care of your belongings.
      </p>

      <h2>Photos and filming at events</h2>
      <p>
        Our convocations are photographed, filmed and streamed live. By attending, you agree that you may appear in photos and videos we publish on this
        website and our social media. If you&apos;d like a picture of you removed, email us and we&apos;ll take it down.
      </p>

      <h2>What you send us</h2>
      <p>
        When you share a testimony or other content, you confirm it&apos;s true and yours to share, and you allow TWC to publish it (with your first name) on
        our website and social media. We may lightly edit for length or spelling, and we may choose not to publish something. Please don&apos;t send anything
        unlawful, hurtful or that shares someone else&apos;s private information.
      </p>

      <h2>Use of our content</h2>
      <p>
        Photos, videos, logos, flyers and text on this site belong to TWC or the people who supplied them. You&apos;re welcome to share links to our pages and
        videos. Please ask us before reusing our photos, logo or recordings elsewhere.
      </p>

      <h2>Giving</h2>
      <p>
        Gifts to TWC support our convocations and outreach. See our <Link href="/refunds" className="font-semibold text-royal-700">Refund Policy</Link> for
        gifts made in error.
      </p>

      <h2>Links to other sites</h2>
      <p>We link to YouTube, social media and partner websites. We aren&apos;t responsible for their content or privacy practices.</p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms from time to time; the latest version is always on this page. Questions? Email{" "}
        <a href={`mailto:${site.email}`} className="font-semibold text-royal-700">{site.email}</a> or call {site.phoneDisplay}.
      </p>
    </LegalPage>
  );
}
