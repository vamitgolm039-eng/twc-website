import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of Use", description: "Terms for using The Worship Convocation website.", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <LegalPage title="Terms of Use">
      <p>By using this website you agree to these terms.</p>
      <h2>Use of content</h2>
      <p>Photos, videos, logos and text on this site belong to The Worship Convocation or the people who supplied them. Please ask before reusing them.</p>
      <h2>Events</h2>
      <p>Event details may change. We will do our best to notify registered attendees by email of any changes to dates, venues or ministers.</p>
      <h2>Donations and purchases</h2>
      <p>Payments are processed securely by Paystack. See our Refund Policy for details on refunds.</p>
      <h2>Changes</h2>
      <p>We may update these terms from time to time. The latest version will always be on this page.</p>
    </LegalPage>
  );
}
