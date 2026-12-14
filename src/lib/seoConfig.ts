/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - SEO CONFIGURATION TYPES & DEFAULTS
 * Shared between Admin SEO Manager, API routes, and Server Metadata generators.
 * ==============================================================================
 */

export interface SeoPageConfig {
  id: string;
  pageName: string;
  path: string;
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
}

export interface SeoGlobalConfig {
  siteUrl: string;
  googleSiteVerification: string;
  gaMeasurementId: string;
}

export const DEFAULT_SEO_GLOBAL: SeoGlobalConfig = {
  siteUrl: "https://www.mohanlalexim.com",
  googleSiteVerification: "",
  gaMeasurementId: "",
};

export const DEFAULT_SEO_PAGES: SeoPageConfig[] = [
  {
    id: "home",
    pageName: "Home Page",
    path: "/",
    title:
      "Mohanlal & Sons Exim Private Limited | Agricultural Products Exporter India",
    description:
      "Leading Indian agricultural trading and export company specializing in Fresh Garlic, Fresh Onion, Fruits, Vegetables, and Dehydrated Food Products for international B2B buyers.",
    keywords:
      "Agricultural Exporter in India, Fresh Garlic Exporter from India, Fresh Onion Exporter from India, Fruits and Vegetables Exporter, Indian Agricultural Products Supplier, Dehydrated Garlic and Onion Supplier",
    canonicalUrl: "https://www.mohanlalexim.com/",
  },
  {
    id: "about",
    pageName: "About Us",
    path: "/about",
    title: "About Us | Mohanlal & Sons Exim Private Limited",
    description:
      "Learn about Mohanlal & Sons Exim Private Limited — an India-based agricultural trading and international export enterprise committed to quality sourcing and long-term buyer partnerships.",
    keywords:
      "About Mohanlal and Sons Exim, Indian Agro Export Company, Agricultural Produce Exporter India, B2B Food Supplier India",
    canonicalUrl: "https://www.mohanlalexim.com/about",
  },
  {
    id: "products",
    pageName: "Products Catalog",
    path: "/products",
    title: "Export Agricultural Produce Catalog | Mohanlal & Sons Exim",
    description:
      "Browse Indian fresh garlic bulbs, Nashik red onions, white onions, Bhagwa pomegranates, and seasonal export commodities ready for FCL reefer shipping.",
    keywords:
      "Indian Garlic Wholesale, Nashik Red Onion Export, Indian Pomegranate Importers, Agro Commodity Exporters India",
    canonicalUrl: "https://www.mohanlalexim.com/products",
  },
  {
    id: "capabilities",
    pageName: "Our Capabilities",
    path: "/capabilities",
    title: "Capabilities & Operations | Mohanlal & Sons Exim Private Limited",
    description:
      "Explore agricultural sourcing, fresh produce procurement, sorting and grading, export packaging, maritime & road logistics coordination, and future dehydration plans.",
    keywords:
      "Agricultural Sourcing India, Produce Grading Sorting India, Export Packaging Solutions, Reefer Sea Freight Coordination",
    canonicalUrl: "https://www.mohanlalexim.com/capabilities",
  },
  {
    id: "quality",
    pageName: "Quality & Standards",
    path: "/quality",
    title: "Quality Inspection & Food Safety Standards | Mohanlal & Sons Exim",
    description:
      "Learn about our 6-stage post-harvest grading, reefer temperature control (-1°C to +4°C), and international phytosanitary compliance standards.",
    keywords:
      "Agricultural Quality Inspection India, APEDA Registered Exporter, FSSAI Export License, Phytosanitary Export Produce",
    canonicalUrl: "https://www.mohanlalexim.com/quality",
  },
  {
    id: "export-markets",
    pageName: "Export Markets",
    path: "/export-markets",
    title: "Export Markets & Global Vision | Mohanlal & Sons Exim Private Limited",
    description:
      "Discover the international trade corridors, maritime discharge seaports, overland road links, and prospective target markets served from Indian farm hubs.",
    keywords:
      "Indian Agro Export Markets, Middle East GCC Produce Importers, Southeast Asia Onion Garlic Supply, JNPT Mundra Agro Exports",
    canonicalUrl: "https://www.mohanlalexim.com/export-markets",
  },
  {
    id: "contact",
    pageName: "Contact Us",
    path: "/contact",
    title: "Contact Export Desk | Mohanlal & Sons Exim Private Limited",
    description:
      "Connect with Mohanlal & Sons Exim Private Limited in India for wholesale agricultural enquiries, export documentation, and commercial partnerships.",
    keywords:
      "Contact Indian Agricultural Exporter, Mohanlal Exim Phone WhatsApp, India Agro Export Desk",
    canonicalUrl: "https://www.mohanlalexim.com/contact",
  },
  {
    id: "quote",
    pageName: "Get a Quote (RFQ)",
    path: "/get-a-quote",
    title: "Request Commercial Export Quotation (RFQ) | Mohanlal & Sons Exim",
    description:
      "Submit container specifications, volume in metric tons, packaging preferences, and discharge port details for rapid FOB or CIF proforma pricing.",
    keywords:
      "Agricultural RFQ India, Fresh Garlic Price FOB, Indian Onion CIF Quote, Import Produce from India",
    canonicalUrl: "https://www.mohanlalexim.com/get-a-quote",
  },
];

/**
 * Merge saved JSON pages cleanly with DEFAULT_SEO_PAGES so newly added default
 * routes still appear even if older DB records only saved the initial 4 routes.
 */
export function mergeSeoPagesWithDefaults(
  rawJson?: string | null
): SeoPageConfig[] {
  if (!rawJson || !rawJson.trim()) return DEFAULT_SEO_PAGES;
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) return DEFAULT_SEO_PAGES;

    const byKey = new Map<string, Partial<SeoPageConfig>>();
    for (const item of parsed) {
      if (item && typeof item === "object") {
        if (typeof item.path === "string") byKey.set(item.path, item);
        if (typeof item.id === "string") byKey.set(item.id, item);
      }
    }

    return DEFAULT_SEO_PAGES.map((def) => {
      const saved = byKey.get(def.path) || byKey.get(def.id);
      if (!saved) return def;
      return {
        id: def.id,
        pageName: def.pageName,
        path: def.path,
        title:
          typeof saved.title === "string" && saved.title.trim()
            ? saved.title.trim()
            : def.title,
        description:
          typeof saved.description === "string" && saved.description.trim()
            ? saved.description.trim()
            : def.description,
        keywords:
          typeof saved.keywords === "string" ? saved.keywords : def.keywords,
        canonicalUrl:
          typeof saved.canonicalUrl === "string" && saved.canonicalUrl.trim()
            ? saved.canonicalUrl.trim()
            : def.canonicalUrl,
      };
    });
  } catch {
    return DEFAULT_SEO_PAGES;
  }
}

export function parseSeoGlobalConfig(rawJson?: string | null): SeoGlobalConfig {
  if (!rawJson || !rawJson.trim()) return DEFAULT_SEO_GLOBAL;
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== "object") return DEFAULT_SEO_GLOBAL;
    return {
      siteUrl:
        typeof parsed.siteUrl === "string" && parsed.siteUrl.trim()
          ? parsed.siteUrl.trim().replace(/\/+$/, "")
          : DEFAULT_SEO_GLOBAL.siteUrl,
      googleSiteVerification:
        typeof parsed.googleSiteVerification === "string"
          ? parsed.googleSiteVerification.trim()
          : "",
      gaMeasurementId:
        typeof parsed.gaMeasurementId === "string"
          ? parsed.gaMeasurementId.trim()
          : "",
    };
  } catch {
    return DEFAULT_SEO_GLOBAL;
  }
}
