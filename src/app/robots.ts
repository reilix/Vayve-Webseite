import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    host: "https://vayve.de",
    sitemap: "https://vayve.de/sitemap.xml",
  };
}
