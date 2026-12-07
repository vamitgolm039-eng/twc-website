import type { MetadataRoute } from "next";
import { editions } from "@/data/editions";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/events", "/editions", "/gallery", "/give", "/contact", "/privacy", "/terms", "/refunds"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...editions.map((e) => ({ url: `${site.url}/editions/${e.year}`, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
