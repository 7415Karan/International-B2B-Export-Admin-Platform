/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - SERVER-SIDE DYNAMIC CONFIG FETCHERS
 * Reads live SiteSettings, Certificates, and WebsiteContent from PostgreSQL
 * with graceful fallback to verified defaults if DB is offline.
 * ==============================================================================
 */

import { prisma } from "@/lib/prisma";
import {
  DEFAULT_SITE_SETTINGS,
  buildSiteSettingsFromMap,
  type SiteSettingsData,
} from "@/lib/siteConfig";

export interface PublicCertificateItem {
  id: string;
  title: string;
  issuingAuthority: string;
  type: string;
  status: string;
  validityDetails: string;
  fileUrl?: string | null;
}

export const DEFAULT_PUBLIC_CERTIFICATES: PublicCertificateItem[] = [
  {
    id: "default-iec",
    title: "Import Export Code (IEC)",
    issuingAuthority:
      "Directorate General of Foreign Trade (DGFT), Ministry of Commerce & Industry, Govt of India",
    type: "Statutory",
    status: "Verified & On File",
    validityDetails:
      "Primary statutory license enabling international commercial export and import operations.",
  },
  {
    id: "default-apeda",
    title: "APEDA Registration / RCMC",
    issuingAuthority:
      "Agricultural & Processed Food Products Export Development Authority (APEDA)",
    type: "Statutory",
    status: "Verified & On File",
    validityDetails:
      "Statutory export promotion council registration covering fresh fruits, vegetables, and agro-commodities.",
  },
  {
    id: "default-fssai",
    title: "FSSAI Food Safety Licence",
    issuingAuthority: "Food Safety and Standards Authority of India (FSSAI)",
    type: "Food Safety",
    status: "Verified & On File",
    validityDetails:
      "Central food safety license certifying hygienic handling, storage, and food safety standards.",
  },
  {
    id: "default-gst",
    title: "GST Registration",
    issuingAuthority:
      "Goods and Services Tax Network (GSTN), Ministry of Finance, Govt of India",
    type: "Tax / Corporate",
    status: "Verified & On File",
    validityDetails: "Statutory corporate tax and business registration in India.",
  },
  {
    id: "default-phyto",
    title: "Plant Quarantine & Phytosanitary Certificate",
    issuingAuthority:
      "Directorate of Plant Protection, Quarantine & Storage (DPPQS), Govt of India",
    type: "Per Consignment",
    status: "Per Consignment",
    validityDetails:
      "Mandatory consignment-wise health certificate verifying freedom from quarantine pests.",
  },
  {
    id: "default-fumigation",
    title: "Export Fumigation & Pest Control",
    issuingAuthority:
      "Accredited International Fumigation Service Providers (NSPM-15 / Methyl Bromide / Phosphine)",
    type: "Per Consignment",
    status: "Per Consignment",
    validityDetails:
      "Container fumigation protocols certifying pest-free wooden packaging and produce safety.",
  },
];

/**
 * Fetch live public SiteSettings from PostgreSQL
 */
export async function getPublicSiteSettings(): Promise<SiteSettingsData> {
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { isPublic: true },
    });

    if (rows.length === 0) {
      return DEFAULT_SITE_SETTINGS;
    }

    const map: Record<string, string> = {};
    for (const r of rows) {
      map[r.key] = r.value;
    }

    return buildSiteSettingsFromMap(map, false);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

/**
 * Fetch live Certificates from PostgreSQL
 */
export async function getPublicCertificates(): Promise<PublicCertificateItem[]> {
  try {
    const rows = await prisma.certificate.findMany({
      orderBy: { displayOrder: "asc" },
    });

    if (rows.length > 0) {
      return rows.map((r) => ({
        id: r.id,
        title: r.title,
        issuingAuthority: r.issuingAuthority,
        type: r.type,
        status: r.status,
        validityDetails: r.validityDetails,
        fileUrl: r.fileUrl,
      }));
    }
  } catch {
    // Graceful fallback when DB offline
  }

  return DEFAULT_PUBLIC_CERTIFICATES;
}

/**
 * Fetch CMS WebsiteContent overrides for a specific pageSlug from PostgreSQL
 */
export async function getWebsiteContentForPage(
  pageSlug: string
): Promise<Record<string, { headline: string; body: string }>> {
  const result: Record<string, { headline: string; body: string }> = {};
  try {
    const rows = await prisma.websiteContent.findMany({
      where: { pageSlug },
    });
    for (const r of rows) {
      result[r.sectionKey] = {
        headline: r.headline,
        body: r.body,
      };
    }
  } catch {
    // Graceful fallback
  }
  return result;
}
