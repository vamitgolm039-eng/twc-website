import type { Metadata, Viewport } from "next";
import { DM_Sans, EB_Garamond } from "next/font/google";
import { site } from "@/data/site";
import "./globals.css";

// Font F, chosen by the TWC lead: EB Garamond for headings, DM Sans for text, buttons and labels.
const ebGaramond = EB_Garamond({ subsets: ["latin"], weight: ["500", "600"], style: ["normal", "italic"], variable: "--font-eb-garamond", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  icons: { icon: "/images/brand/icon.png", apple: "/images/brand/apple-icon.png" },
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_GH",
    images: [{ url: "/images/hero/worship-night.jpg", width: 2800, height: 1396, alt: "Worshippers at The Worship Convocation" }],
  },
  twitter: { card: "summary_large_image" },
  // Google Search Console: paste the code from its "HTML tag" option into Vercel as GOOGLE_SITE_VERIFICATION.
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { themeColor: "#06123f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${ebGaramond.variable} ${dmSans.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
