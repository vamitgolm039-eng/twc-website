import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Refund Policy", description: "Refund policy for donations, shop orders and paid event registrations.", alternates: { canonical: "/refunds" } };

export default function Refunds() {
  return (
    <LegalPage title="Refund Policy">
      <h2>Gifts and donations</h2>
      <p>
        Gifts to The Worship Convocation, by bank transfer or Mobile Money, are generally non-refundable because they are used straight away for our
        convocations and outreach. If you gave in error (for example the wrong amount, or a payment sent twice), contact us within 7 days with the
        transaction reference and we&apos;ll review your request and, where appropriate, return the money to the account it came from.
      </p>
      <h2>Event registration</h2>
      <p>Registration for our convocations is free. If we ever hold a paid event and it&apos;s cancelled, everyone who paid will be refunded in full.</p>
      <h2>Merchandise</h2>
      <p>If we sell merchandise in future, our exchange and return policy will be published here before sales open.</p>
      <h2>Contact</h2>
      <p>Email <a href={`mailto:${site.email}`} className="font-semibold text-royal-700">{site.email}</a> or call {site.phoneDisplay}.</p>
    </LegalPage>
  );
}
