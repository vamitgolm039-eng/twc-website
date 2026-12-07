import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getActiveAnnouncement } from "@/lib/content";

// Public pages are static and refresh at least every 10 minutes. Saving in the admin refreshes them straight away.
export const revalidate = 600;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const announcement = await getActiveAnnouncement();
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded bg-white px-4 py-2 text-navy-950 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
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
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
