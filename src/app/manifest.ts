import type { MetadataRoute } from "next";
import { site } from "@/data/site";

// Lets visitors add TWC to their phone's home screen like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "TWC",
    description: site.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#06123f",
    theme_color: "#06123f",
    icons: [
      { src: "/images/brand/app-192.png", sizes: "192x192", type: "image/png" },
      { src: "/images/brand/app-512.png", sizes: "512x512", type: "image/png" },
      { src: "/images/brand/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Next convocation", url: "/events" },
      { name: "Prayer Wall", url: "/prayer" },
      { name: "Give", url: "/give" },
    ],
  };
}
