import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { POSTS } from "@/lib/posts";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/services", "/vastu-tips", "/testimonials", "/faq", "/contact"];
  const now = new Date();
  return [
    ...pages.map((p) => ({
      url: `${SITE.url}${p}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: p === "" ? 1 : p === "/services" || p === "/contact" ? 0.9 : 0.7,
    })),
    ...POSTS.map((p) => ({
      url: `${SITE.url}/vastu-tips/${p.slug}`,
      lastModified: new Date(p.date),
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
