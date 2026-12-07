import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/data/site";

export const metadata: Metadata = { title: "Privacy Policy", description: "How The Worship Convocation collects and uses your personal information.", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>The Worship Convocation LBG (&quot;TWC&quot;, &quot;we&quot;) respects your privacy. This policy explains what we collect when you use this website and how we use it.</p>
      <h2>What we collect</h2>
      <p>When you register for an event, contact us, subscribe to our newsletter, give or buy from our shop, we collect the details you enter, such as your name, email, phone number and church or organisation.</p>
      <h2>How we use it</h2>
      <p>We use your details to manage registrations, reply to messages, send receipts and, only if you opt in, send you news about our events. We never sell your data.</p>
      <h2>Who we share it with</h2>
      <p>We use trusted service providers to run this site: Supabase (database), Netlify (hosting), Brevo (email) and Paystack (payments). They process data only on our behalf.</p>
      <h2>Your choices</h2>
      <p>You can unsubscribe from emails at any time using the link in each email, or ask us to correct or delete your data by writing to <a href={`mailto:${site.email}`} className="font-semibold text-royal-700">{site.email}</a>.</p>
    </LegalPage>
  );
}
