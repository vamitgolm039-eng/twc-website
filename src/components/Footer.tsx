import Image from "next/image";
import Link from "next/link";
import { site } from "@/data/site";
import { InstallApp } from "./InstallApp";
import { NewsletterForm } from "./NewsletterForm";
import { SocialIcons } from "./SocialIcons";

const cols = [
  {
    title: "Explore",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/events", label: "Events & activities" },
      { href: "/editions", label: "Past editions" },
      { href: "/gallery", label: "Gallery" },
      { href: "/outreach", label: "Outreach" },
      { href: "/testimonies", label: "Testimonies" },
      { href: "/prayer", label: "Prayer Wall" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { href: "/events#register", label: "Register" },
      { href: "/invite", label: "Invite a friend" },
      { href: "/frame", label: "Photo frame" },
      { href: "/prayer#ask", label: "Request prayer" },
      { href: "/volunteer", label: "Volunteer" },
      { href: "/partners", label: "Partner with us" },
      { href: "/partner-pack", label: "Partnership pack" },
      { href: "/testimonies#share", label: "Share a testimony" },
      { href: "/feedback", label: "Give feedback" },
      { href: "/give", label: "Give" },
      { href: "/contact", label: "Contact us" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="smoke text-white/80">
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
        <div>
          <Image src="/images/brand/logo.png" alt="The Worship Convocation" width={696} height={461} className="h-16 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            An interdenominational ministry hosting all-night revivals of worship and prayer since {site.founded}.
          </p>
          <SocialIcons className="mt-5" />
        </div>

        {cols.map((c) => (
          <div key={c.title}>
            <h2 className="font-display text-sm font-bold tracking-widest text-white uppercase">{c.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-sky-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="font-display text-sm font-bold tracking-widest text-white uppercase">Stay in the loop</h2>
          <p className="mt-4 text-sm">Get dates, ministers and updates for the next convocation.</p>
          <NewsletterForm variant="dark" className="mt-4" />
          <p className="mt-6 text-sm">
            <a href={`mailto:${site.email}`} className="hover:text-sky-300">
              {site.email}
            </a>
            <br />
            <a href={`tel:${site.phoneIntl}`} className="hover:text-sky-300">
              {site.phoneDisplay}
            </a>
            {" · "}
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-sky-300">
              WhatsApp
            </a>
          </p>
          <InstallApp />
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} The Worship Convocation LBG. All rights reserved.</p>
          <ul className="flex gap-5">
            <li><Link href="/privacy" className="hover:text-white">Privacy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms</Link></li>
            <li><Link href="/refunds" className="hover:text-white">Refunds</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
