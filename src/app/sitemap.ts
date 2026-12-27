import type { MetadataRoute } from "next";
import { albums } from "@/data/albums";
import { getEditions } from "@/lib/content";
import { site } from "@/data/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const editions = await getEditions();
  const pages = ["", "/about", "/events", "/editions", "/ministers", "/watch", "/gallery", "/albums", "/moments", "/outreach", "/invite", "/prayer", "/partner-pack", "/feedback", "/testimonies", "/volunteer", "/partners", "/give", "/contact", "/privacy", "/terms", "/refunds"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...editions.map((e) => ({ url: `${site.url}/editions/${e.year}`, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...albums.map((a) => ({ url: `${site.url}/albums/${a.year}`, changeFrequency: "monthly" as const, priority: 0.7 })),
    ...editions.map((e) => ({ url: `${site.url}/recap/${e.year}`, changeFrequency: "yearly" as const, priority: 0.4 })),
  ];
}
