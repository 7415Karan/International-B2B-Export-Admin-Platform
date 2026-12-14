/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - DYNAMIC SITE CONFIGURATION TYPES
 * Client-safe defaults, JSON parsers, and helpers for Admin-managed settings.
 * ==============================================================================
 */

export interface LeadershipProfile {
  name: string;
  roleTitle: string;
  description: string;
}

export interface TargetRegionItem {
  region: string;
  status: string;
  ports: string;
  focus: string;
  transitDays: string;
}

export interface SeaportHubItem {
  name: string;
  location: string;
  role: string;
}

export interface SiteSettingsData {
  companyName: string;
  phone: string;
  whatsapp: string;
  businessHours: string;
  officialEmail: string;
  registeredAddress: string;
  notificationEmail?: string;
  defaultCurrency: string;
  defaultUnit: string;
  whatsappWelcomeMsg: string;
  googleMapsEmbedUrl: string;
  googleMapsLink: string;
  cinNumber: string;
  showLeadership: boolean;
  leadershipProfiles: LeadershipProfile[];
  exportTargetRegions: TargetRegionItem[];
  indianSeaports: SeaportHubItem[];
  roadCorridorsNote: string;
}

export const DEFAULT_LEADERSHIP_PROFILES: LeadershipProfile[] = [
  {
    name: "[Name to be supplied]",
    roleTitle: "Director — Operations & Sourcing",
    description:
      "Oversees agricultural procurement hubs, farmer networks, and quality calibration across Indian growing belts.",
  },
  {
    name: "[Name to be supplied]",
    roleTitle: "Director — International Trade & Exim",
    description:
      "Leads international commercial relations, customs compliance, reefer logistics, and buyer contract execution.",
  },
  {
    name: "[Name to be supplied]",
    roleTitle: "Quality Assurance & Compliance Head",
    description:
      "Supervises post-harvest sorting, phytosanitary certifications, food safety standards, and export packaging.",
  },
];

export const DEFAULT_TARGET_REGIONS: TargetRegionItem[] = [
  {
    region: "Middle East & GCC",
    status: "Primary Target Market",
    ports:
      "Jebel Ali (Dubai), Jeddah Islamic Port, Dammam, Hamad Port (Qatar), Shuwaikh (Kuwait), Sohar (Oman)",
    focus:
      "High regular volume demand for Fresh Garlic, Nashik Red Onions, and Bhagwa Pomegranates.",
    transitDays: "3 to 6 Days Sea Transit from Western Indian Ports",
  },
  {
    region: "Southeast Asia",
    status: "High Growth Market of Interest",
    ports:
      "Singapore, Port Klang / Penang (Malaysia), Bangkok / Laem Chabang (Thailand), Manila (Philippines), Jakarta (Indonesia)",
    focus:
      "Year-round demand for medium-to-large calibrated Indian Garlic and Red/Pink Onions.",
    transitDays: "6 to 12 Days Sea Transit",
  },
  {
    region: "Europe & Mediterranean",
    status: "Prospective Target Market",
    ports:
      "Rotterdam (Netherlands), Antwerp (Belgium), Hamburg (Germany), Piraeus (Greece), Genoa / Trieste (Italy)",
    focus:
      "Strict GlobalGAP and maximum residue limit (MRL) compliant fresh produce and future dehydrated ingredients.",
    transitDays: "18 to 26 Days Reefer Maritime Transit",
  },
  {
    region: "Africa & Indian Ocean",
    status: "Emerging Market of Interest",
    ports:
      "Mombasa (Kenya), Dar es Salaam (Tanzania), Port Louis (Mauritius), Durban (South Africa)",
    focus:
      "Bulk commercial shipments of storage-hardy red onions and fresh white garlic bulbs.",
    transitDays: "8 to 14 Days Sea Transit",
  },
];

export const DEFAULT_INDIAN_SEAPORTS: SeaportHubItem[] = [
  {
    name: "Jawaharlal Nehru Port (JNPT / Nhava Sheva)",
    location: "Navi Mumbai, Maharashtra",
    role: "India's premier container gateway for fresh agricultural exports to Gulf, Europe, and Asia.",
  },
  {
    name: "Mundra Port (APSEZ)",
    location: "Kutch, Gujarat",
    role: "Deep-water port facilitating expedited container stuffing for northern and western crop harvests.",
  },
  {
    name: "Chennai & Pipavav Ports",
    location: "Tamil Nadu & Gujarat",
    role: "Strategic alternate maritime hubs for direct Southeast Asian and Far Eastern trade lanes.",
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  companyName: "Mohanlal & Sons Exim Private Limited",
  phone: "+91 8871029820",
  whatsapp: "+91 8871029820",
  businessHours: "8:00 AM to 8:00 PM IST",
  officialEmail: "[To be provided]",
  registeredAddress: "[To be provided, India]",
  notificationEmail: "export@mohanlalexim.com",
  defaultCurrency: "USD ($)",
  defaultUnit: "Metric Tons (MT)",
  whatsappWelcomeMsg:
    "Hello Mohanlal & Sons Exim Private Limited. I am interested in your agricultural products and would like to discuss a business enquiry.",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=India&t=&z=5&ie=UTF8&iwloc=&output=embed",
  googleMapsLink: "https://maps.google.com",
  cinNumber: "",
  showLeadership: true,
  leadershipProfiles: DEFAULT_LEADERSHIP_PROFILES,
  exportTargetRegions: DEFAULT_TARGET_REGIONS,
  indianSeaports: DEFAULT_INDIAN_SEAPORTS,
  roadCorridorsNote:
    "Refrigerated & covered truck corridors connecting farm hubs to Indian seaports and neighboring land borders.",
};

function safeParseJsonArray<T>(raw: string | undefined, fallback: T[]): T[] {
  if (!raw || !raw.trim()) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Normalize key/value SiteSetting strings from PostgreSQL into typed SiteSettingsData
 */
export function buildSiteSettingsFromMap(
  map: Record<string, string>,
  includePrivate = false
): SiteSettingsData {
  const showLeadershipVal =
    map.showLeadership ?? map.show_leadership ?? "true";

  const result: SiteSettingsData = {
    companyName:
      map.companyName || map.company_name || DEFAULT_SITE_SETTINGS.companyName,
    phone: map.phone || map.contact_phone || DEFAULT_SITE_SETTINGS.phone,
    whatsapp:
      map.whatsapp || map.whatsapp_number || DEFAULT_SITE_SETTINGS.whatsapp,
    businessHours:
      map.businessHours ||
      map.business_hours ||
      DEFAULT_SITE_SETTINGS.businessHours,
    officialEmail:
      map.officialEmail ||
      map.official_email ||
      DEFAULT_SITE_SETTINGS.officialEmail,
    registeredAddress:
      map.registeredAddress ||
      map.registered_address ||
      DEFAULT_SITE_SETTINGS.registeredAddress,
    defaultCurrency:
      map.defaultCurrency || DEFAULT_SITE_SETTINGS.defaultCurrency,
    defaultUnit: map.defaultUnit || DEFAULT_SITE_SETTINGS.defaultUnit,
    whatsappWelcomeMsg:
      map.whatsappWelcomeMsg || DEFAULT_SITE_SETTINGS.whatsappWelcomeMsg,
    googleMapsEmbedUrl:
      map.googleMapsEmbedUrl || DEFAULT_SITE_SETTINGS.googleMapsEmbedUrl,
    googleMapsLink:
      map.googleMapsLink || DEFAULT_SITE_SETTINGS.googleMapsLink,
    cinNumber: map.cinNumber || DEFAULT_SITE_SETTINGS.cinNumber,
    showLeadership: showLeadershipVal !== "false",
    leadershipProfiles: safeParseJsonArray<LeadershipProfile>(
      map.leadershipProfilesJson,
      DEFAULT_LEADERSHIP_PROFILES
    ),
    exportTargetRegions: safeParseJsonArray<TargetRegionItem>(
      map.exportTargetRegionsJson,
      DEFAULT_TARGET_REGIONS
    ),
    indianSeaports: safeParseJsonArray<SeaportHubItem>(
      map.indianSeaportsJson,
      DEFAULT_INDIAN_SEAPORTS
    ),
    roadCorridorsNote:
      map.roadCorridorsNote || DEFAULT_SITE_SETTINGS.roadCorridorsNote,
  };

  if (includePrivate) {
    result.notificationEmail =
      map.notificationEmail ||
      map.notification_email ||
      DEFAULT_SITE_SETTINGS.notificationEmail;
  }

  return result;
}

/**
 * Strip non-digits for wa.me links
 */
export function sanitizeWhatsAppDigits(phone: string): string {
  return (phone || "918871029820").replace(/[^0-9]/g, "") || "918871029820";
}

/**
 * Check if officialEmail is a real email rather than a placeholder
 */
export function isRealEmail(email?: string | null): boolean {
  if (!email) return false;
  const trimmed = email.trim();
  if (
    trimmed.includes("[") ||
    trimmed.toLowerCase().includes("to be provided") ||
    trimmed.toLowerCase().includes("pending")
  ) {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}
