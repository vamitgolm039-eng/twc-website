import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How The Worship Convocation collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy" },
};

const mail = <a href={`mailto:${site.email}`} className="font-semibold text-royal-700">{site.email}</a>;

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        The Worship Convocation LBG (&quot;TWC&quot;, &quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains what personal information we collect
        through this website, why, and the choices you have. We handle personal data in line with Ghana&apos;s Data Protection Act, 2012 (Act 843).
      </p>

      <h2>What we collect</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Event registration:</strong> your name, email, phone number, church (optional), the region you are travelling from (optional) and how you heard about us.</li>
        <li><strong>Newsletter:</strong> your email address, and your name if you registered for an event.</li>
        <li><strong>Contact and partnership messages:</strong> your name, email, phone (optional) and your message.</li>
        <li><strong>Volunteering:</strong> your name, email, phone, church (optional), the teams you chose and anything you tell us about your skills.</li>
        <li><strong>Testimonies:</strong> your name, email, the convocation you attended, your testimony, and an audio or video recording or a video link (optional). Recordings stay private until our team approves them.</li>
        <li><strong>Prayer requests:</strong> the name you give (or &ldquo;Anonymous&rdquo;) and your request.</li>
        <li><strong>Prayer watch:</strong> your name and the half-hour you chose to pray.</li>
        <li><strong>Feedback:</strong> your ratings and comments, and your name and email only if you choose to give them.</li>
      </ul>
      <p>We only collect what you type or record in our forms. The camera and microphone are only used if you press record. We don&apos;t use advertising or tracking cookies.</p>

      <h2>How we use it</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>To plan each convocation (seating, security, refreshments) and send you confirmations and any changes to the date or venue.</li>
        <li>If you registered for a convocation: to send you a reminder a week before and the day before, and a thank-you email the morning after.</li>
        <li>To show totals on the Events page: how many people are coming from each region, and the names of churches that two or more people registered from. Never your name.</li>
        <li>To show prayer requests on the Prayer Wall after our team has read them, and the first names of people on the prayer watch.</li>
        <li>To reply to your messages and to contact you about volunteering or partnership.</li>
        <li>To send our newsletter, only if you subscribed or ticked the box when registering.</li>
        <li>To publish your testimony on this website and our social media, only after you agreed and our team approved it. We show your name and testimony, never your email.</li>
      </ul>
      <p>We never sell or rent your personal information.</p>

      <h2>Who can see it</h2>
      <p>
        Only TWC team members with a dashboard account can see your details, and only what they need for their role. We use trusted service providers
        that process data on our behalf: <strong>Supabase</strong> (secure database and file storage), <strong>Vercel</strong> (website hosting) and{" "}
        <strong>Brevo</strong> (sending emails). Some of these providers store data outside Ghana, with appropriate safeguards.
      </p>

      <h2>Cookies, visitor statistics and embedded videos</h2>
      <p>
        The public website doesn&apos;t set cookies. Team members who sign in to the dashboard get a cookie that keeps them signed in. Videos are embedded
        from YouTube in privacy-enhanced mode; YouTube may set its own cookies when you press play.
      </p>
      <p>
        We count visits with <strong>Vercel Web Analytics</strong> to see which pages are useful. It uses no cookies and doesn&apos;t identify you: we only
        see totals, such as how many people visited a page and which country or device they used.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep registrations for up to two years after the event, to understand attendance over time. Newsletter details are kept until you unsubscribe.
        Messages and volunteer sign-ups are kept for as long as they&apos;re useful, and testimonies for as long as they&apos;re published. You can ask us to delete
        your data sooner.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask to see the personal data we hold about you, to correct it, or to delete it. You can unsubscribe from our newsletter at any time with the link
        in every email. To make a request, email {mail} or call {site.phoneDisplay}. If you&apos;re unhappy with how we handled your data, you can also contact
        the Data Protection Commission of Ghana.
      </p>

      <h2>Children</h2>
      <p>Our convocations welcome all ages, but our forms are meant for people aged 13 and over. A parent or guardian can register on behalf of a younger child.</p>

      <h2>Changes</h2>
      <p>
        If we change this policy, we&apos;ll update the date at the top of this page. See also our <Link href="/terms" className="font-semibold text-royal-700">Terms of Use</Link>.
      </p>
    </LegalPage>
  );
}
