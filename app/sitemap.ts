import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";

const BASE = process.env.SITE_URL || "https://example.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const services = getContent("services").items.map((s: any) => `/services/${s.slug}`);
  const projects = getContent("projects").items.map((p: any) => `/projects/${p.slug}`);
  const products = getContent("products").items.map((p: any) => `/products/${p.slug}`);
  const technologies = getContent("technologies").pages.map((t: any) => `/technologies/${t.slug}`);
  const posts = getContent("blog").items.map((b: any) => `/blog/${b.slug}`);

  const staticPages = [
    "",
    "/about",
    "/services",
    "/projects",
    "/references",
    "/products",
    "/technologies",
    "/technologies/ro-demonstration",
    "/blog",
    "/faq",
    "/contact",
    "/quote",
    "/privacy",
    "/terms",
  ];

  return [...staticPages, ...services, ...projects, ...products, ...technologies, ...posts].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.split("/").length > 2 ? 0.6 : 0.8,
  }));
}
