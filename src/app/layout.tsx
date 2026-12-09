import type { Metadata, Viewport } from "next";
import { DM_Sans, DM_Serif_Display, EB_Garamond, Inter, Montserrat, Work_Sans } from "next/font/google";
import FontPreview from "@/components/FontPreview";
import { site } from "@/data/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], weight: ["600", "700", "800", "900"], variable: "--font-montserrat", display: "swap" });

// Font preview for the boss: ?font=f (EB Garamond + DM Sans) or ?font=j (DM Serif Display + Work Sans).
// Not preloaded, so normal visitors don't download them. Remove once a font is chosen.
const ebGaramond = EB_Garamond({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-eb-garamond", display: "swap", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap", preload: false });
const dmSerif = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--font-dm-serif", display: "swap", preload: false });
const workSans = Work_Sans({ subsets: ["latin"], variable: "--font-work-sans", display: "swap", preload: false });
const previewScript = `(function(){try{var k="twc-font",p=new URLSearchParams(location.search).get("font");if(p!==null){p=p.toLowerCase();if(p==="f"||p==="j")localStorage.setItem(k,p);else localStorage.removeItem(k);}var f=localStorage.getItem(k);if(f==="f"||f==="j")document.documentElement.setAttribute("data-font",f);}catch(e){}})();`;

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
  // Google Search Console: paste the code from its "HTML tag" option into Vercel as GOOGLE_SITE_VERIFICATION.
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { themeColor: "#06123f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${montserrat.variable} ${ebGaramond.variable} ${dmSans.variable} ${dmSerif.variable} ${workSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: previewScript }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        {children}
        <FontPreview />
      </body>
    </html>
  );
}
