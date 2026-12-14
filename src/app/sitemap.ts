import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { PRODUCTS } from "@/data/products";
import { getPublicSeoConfig } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { global } = await getPublicSeoConfig();
  const baseUrl =
    (global.siteUrl || "https://www.mohanlalexim.com").replace(/\/+$/, "");

  const staticPaths = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/products", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/capabilities", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/quality", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/export-markets", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/get-a-quote", priority: 0.9, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/terms-and-conditions", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/disclaimer", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/cookie-policy", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/data-usage", priority: 0.3, changeFrequency: "yearly" as const },
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((item) => ({
    url: `${baseUrl}${item.path === "/" ? "" : item.path}`,
    lastModified: new Date(),
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  try {
    const dbProducts = await prisma.product.findMany({
      where: { status: { not: "Draft" } },
      select: { slug: true, updatedAt: true },
    });

    if (dbProducts.length > 0) {
      for (const prod of dbProducts) {
        entries.push({
          url: `${baseUrl}/products/${prod.slug}`,
          lastModified: prod.updatedAt,
          changeFrequency: "weekly",
          priority: 0.85,
        });
      }
      return entries;
    }
  } catch {
    // Fallback to static catalog if database unreachable
  }

  for (const prod of PRODUCTS) {
    entries.push({
      url: `${baseUrl}/products/${prod.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  return entries;
}
