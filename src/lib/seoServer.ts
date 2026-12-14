/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - SERVER-SIDE SEO DATA & METADATA BUILDER
 * Reads persisted SEO page settings & analytics tags from PostgreSQL
 * with graceful fallback when database is offline during static builds.
 * ==============================================================================
 */

import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_SEO_GLOBAL,
  DEFAULT_SEO_PAGES,
  mergeSeoPagesWithDefaults,
  parseSeoGlobalConfig,
  type SeoGlobalConfig,
  type SeoPageConfig,
} from "@/lib/seoConfig";

export const SEO_PAGES_SETTING_KEY = "seoPagesJson";
export const SEO_GLOBAL_SETTING_KEY = "seoGlobalJson";

export interface LoadedSeoConfig {
  pages: SeoPageConfig[];
  global: SeoGlobalConfig;
}

export async function getPublicSeoConfig(): Promise<LoadedSeoConfig> {
  try {
    const rows = await prisma.siteSetting.findMany({
      where: {
        key: { in: [SEO_PAGES_SETTING_KEY, SEO_GLOBAL_SETTING_KEY] },
      },
    });

    const map: Record<string, string> = {};
    for (const r of rows) {
      map[r.key] = r.value;
    }

    return {
      pages: mergeSeoPagesWithDefaults(map[SEO_PAGES_SETTING_KEY]),
      global: parseSeoGlobalConfig(map[SEO_GLOBAL_SETTING_KEY]),
    };
  } catch {
    return {
      pages: DEFAULT_SEO_PAGES,
      global: DEFAULT_SEO_GLOBAL,
    };
  }
}

export function buildSafeUrl(rawUrl?: string | null): URL | undefined {
  if (!rawUrl) return undefined;
  try {
    const u = new URL(rawUrl.trim());
    if (u.protocol === "http:" || u.protocol === "https:") {
      return u;
    }
  } catch {
    // Invalid URL string
  }
  return undefined;
}

export async function getSeoMetadataForPath(path: string): Promise<Metadata> {
  const { pages, global } = await getPublicSeoConfig();
  const entry = pages.find((p) => p.path === path) || pages[0];
  const keywordsList = entry.keywords
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

  const canonical =
    entry.canonicalUrl?.trim() ||
    `${global.siteUrl.replace(/\/+$/, "")}${entry.path}`;

  return {
    title: entry.title,
    description: entry.description,
    keywords: keywordsList,
    alternates: {
      canonical,
    },
    openGraph: {
      title: entry.title,
      description: entry.description,
      url: canonical,
      siteName: "Mohanlal & Sons Exim Private Limited",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
    },
  };
}
