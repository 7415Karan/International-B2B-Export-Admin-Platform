import type { MetadataRoute } from "next";
import { getPublicSeoConfig } from "@/lib/seoServer";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { global } = await getPublicSeoConfig();
  const baseUrl =
    (global.siteUrl || "https://www.mohanlalexim.com").replace(/\/+$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
