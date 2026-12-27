import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { BackToTop } from "@/components/BackToTop";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Header } from "@/components/Header";
import { site } from "@/data/site";
import { endedWithin, getActiveAnnouncement, getLastEvent, getNextEvent, getWatch } from "@/lib/content";

// Tells search engines who we are (name, logo, contact, social profiles).
const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      alternateName: site.shortName,
      url: site.url,
      logo: `${site.url}/images/brand/logo.png`,
      email: site.email,
      telephone: site.phoneIntl,
      foundingDate: String(site.founded),
      address: { "@type": "PostalAddress", addressLocality: "Accra", addressCountry: "GH" },
      sameAs: Object.values(site.socials),
    },
    { "@type": "WebSite", "@id": `${site.url}/#website`, url: site.url, name: site.name, publisher: { "@id": `${site.url}/#organization` } },
  ],
};

// Public pages are static and refresh at least every 10 minutes. Saving in the admin refreshes them straight away.
export const revalidate = 600;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [announcement, watch, last, next] = await Promise.all([getActiveAnnouncement(), getWatch(), getLastEvent(), getNextEvent()]);
  // "Register" only while an event is open for registration; otherwise the same button offers to let people know.
  const registerLabel = next?.registrationOpen ? "Register" : "Get notified";
  const showFeedback = endedWithin(last, 14);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <a href="#main" className="sr-only z-50 rounded bg-white px-4 py-2 text-navy-950 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      {watch.live && watch.youtubeId && (
        <Link href="/#live" className="flex items-center justify-center gap-2 bg-red-600 px-4 py-2 text-center text-sm font-bold text-white hover:bg-red-700">
          <span className="size-2 animate-pulse rounded-full bg-white" aria-hidden="true" />
          We&apos;re live now: {watch.title || "join the convocation"} →
        </Link>
      )}
      {announcement && (
        <div className="bg-gold-500 px-4 py-2 text-center text-sm font-semibold text-navy-950">
          {announcement.message}
          {announcement.link_url && (
            <>
              {" "}
              <a
                href={announcement.link_url}
                className="font-extrabold underline underline-offset-2"
                {...(announcement.link_url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {announcement.link_label || "Learn more"} →
              </a>
            </>
          )}
        </div>
      )}
      <Header registerLabel={registerLabel} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer showFeedback={showFeedback} registerLabel={registerLabel} />
      <BackToTop />
      <WhatsAppButton />
      {/* Anonymous visitor counts (no cookies). Turn on in Vercel: Project > Analytics > Enable. */}
      <Analytics />
    </>
  );
}
