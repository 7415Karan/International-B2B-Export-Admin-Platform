/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - MULTILINGUAL CONFIGURATION
 * Supports 10 international B2B trade languages with Arabic RTL layout support.
 * ==============================================================================
 */

export const SUPPORTED_LOCALES = [
  "en",
  "hi",
  "ar",
  "fr",
  "es",
  "ru",
  "zh",
  "pt",
  "ja",
  "de",
] as const;

export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";
export const LOCALE_HEADER_NAME = "x-next-intl-locale";

export interface LocaleMeta {
  code: AppLocale;
  name: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  isProfessionallyReviewed: boolean;
}

export const LOCALES_META: LocaleMeta[] = [
  { code: "en", name: "English", nativeName: "English", dir: "ltr", isProfessionallyReviewed: true },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", dir: "ltr", isProfessionallyReviewed: false },
  { code: "ar", name: "Arabic", nativeName: "العربية", dir: "rtl", isProfessionallyReviewed: false },
  { code: "fr", name: "French", nativeName: "Français", dir: "ltr", isProfessionallyReviewed: false },
  { code: "es", name: "Spanish", nativeName: "Español", dir: "ltr", isProfessionallyReviewed: false },
  { code: "ru", name: "Russian", nativeName: "Русский", dir: "ltr", isProfessionallyReviewed: false },
  { code: "zh", name: "Chinese (Simplified)", nativeName: "简体中文", dir: "ltr", isProfessionallyReviewed: false },
  { code: "pt", name: "Portuguese", nativeName: "Português", dir: "ltr", isProfessionallyReviewed: false },
  { code: "ja", name: "Japanese", nativeName: "日本語", dir: "ltr", isProfessionallyReviewed: false },
  { code: "de", name: "German", nativeName: "Deutsch", dir: "ltr", isProfessionallyReviewed: false },
];

export function isSupportedLocale(value?: string | null): value is AppLocale {
  if (!value) return false;
  return (SUPPORTED_LOCALES as readonly string[]).includes(value.toLowerCase());
}

export function normalizeLocale(value?: string | null): AppLocale {
  if (!value) return DEFAULT_LOCALE;
  const lower = value.toLowerCase();
  return isSupportedLocale(lower) ? lower : DEFAULT_LOCALE;
}

export function getLocaleMeta(locale?: string | null): LocaleMeta {
  const normalized = normalizeLocale(locale);
  return LOCALES_META.find((l) => l.code === normalized) || LOCALES_META[0];
}

export function getLocaleDirection(locale?: string | null): "ltr" | "rtl" {
  return getLocaleMeta(locale).dir;
}

/**
 * Extract leading locale segment from pathname if present (e.g. /ar/products -> { locale: 'ar', pathname: '/products' })
 */
export function extractLocaleFromPathname(pathname: string): {
  locale: AppLocale | null;
  pathnameWithoutLocale: string;
} {
  const segments = pathname.split("/");
  const maybeLocale = segments[1]?.toLowerCase();

  if (maybeLocale && isSupportedLocale(maybeLocale)) {
    const rest = "/" + segments.slice(2).join("/");
    return {
      locale: maybeLocale,
      pathnameWithoutLocale: rest === "/" || rest === "" ? "/" : rest,
    };
  }

  return {
    locale: null,
    pathnameWithoutLocale: pathname || "/",
  };
}

/**
 * Build a locale-aware path keeping English clean at root and prefixing non-English locales
 */
export function buildLocalizedHref(href: string, locale: string): string {
  if (!href || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
    return href;
  }

  const normalized = normalizeLocale(locale);
  const { pathnameWithoutLocale } = extractLocaleFromPathname(
    href.startsWith("/") ? href : `/${href}`
  );

  if (normalized === DEFAULT_LOCALE) {
    return pathnameWithoutLocale;
  }

  return pathnameWithoutLocale === "/"
    ? `/${normalized}`
    : `/${normalized}${pathnameWithoutLocale}`;
}
