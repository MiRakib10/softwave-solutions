import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.AUTH_URL || "https://softwavesolution.com").replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/book/confirmed"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
