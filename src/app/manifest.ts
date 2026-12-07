import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: "#06123f",
    theme_color: "#06123f",
    icons: [
      { src: "/images/brand/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/images/brand/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
