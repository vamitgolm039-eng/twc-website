import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { site } from "@/data/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["600", "700", "800", "900"], variable: "--font-montserrat", display: "swap" });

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
    images: [{ url: "/images/hero/worship-crowd.jpg", width: 1973, height: 870, alt: "Worshippers at The Worship Convocation" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#06123f" };

// TODO (Phase 2): site-wide announcement banner, managed from /admin.
const announcement: { text: string; href?: string } | null = null;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 rounded bg-white px-4 py-2 text-navy-950 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Skip to content
        </a>
        {announcement && (
          <div className="bg-gold-500 px-4 py-2 text-center text-sm font-semibold text-navy-950">{announcement.text}</div>
        )}
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
