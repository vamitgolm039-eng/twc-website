import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Refund Policy", description: "Refund policy for donations, shop orders and paid event registrations.", alternates: { canonical: "/refunds" } };

export default function Refunds() {
  return (
    <LegalPage title="Refund Policy">
      <h2>Donations</h2>
      <p>Donations are generally non-refundable. If you gave in error (for example, the wrong amount), contact us within 7 days and we will review your request.</p>
      <h2>Shop orders</h2>
      <p>Our policy for exchanges and returns on shop items will be published here when the shop opens.</p>
      <h2>Paid event registrations</h2>
      <p>If a paid event is cancelled, registrants will be refunded in full.</p>
      <h2>Contact</h2>
      <p>Email <a href={`mailto:${site.email}`} className="font-semibold text-royal-700">{site.email}</a> or call {site.phoneDisplay}.</p>
    </LegalPage>
  );
}
