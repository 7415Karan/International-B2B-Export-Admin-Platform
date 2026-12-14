"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Menu,
  X,
  Phone,
  Clock,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  Package,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { MainContainer } from "../ui/Container";
import { Button } from "../ui/Button";
import { LanguageSwitcher } from "../ui/LanguageSwitcher";
import { useSiteSettings } from "../providers/SiteSettingsContext";
import { PRODUCTS } from "@/data/products";
import {
  LOCALE_COOKIE_NAME,
  buildLocalizedHref,
  extractLocaleFromPathname,
} from "@/i18n/config";
import { sanitizeWhatsAppDigits } from "@/lib/siteConfig";
import { cn } from "@/lib/utils";

interface NavProductItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  isPlanned?: boolean;
}

const DEFAULT_NAV_PRODUCTS: NavProductItem[] = PRODUCTS.map((p) => ({
  id: p.id,
  name: p.name,
  slug: p.slug,
  category: p.category,
  isPlanned: Boolean(p.isPlanned),
}));

export const PublicHeader: React.FC = () => {
  const settings = useSiteSettings();
  const locale = useLocale();
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const telHref = `tel:+${sanitizeWhatsAppDigits(settings.phone)}`;
  const router = useRouter();
  const rawPathname = usePathname();
  const { pathnameWithoutLocale } = extractLocaleFromPathname(rawPathname || "/");

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isProductsDropdownOpen, setIsProductsDropdownOpen] = useState(false);
  const [isMobileProductsOpen, setIsMobileProductsOpen] = useState(false);
  const [navProducts, setNavProducts] = useState<NavProductItem[]>(
    DEFAULT_NAV_PRODUCTS
  );

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const navLinks = [
    { name: tNav("home"), href: "/" },
    { name: tNav("about"), href: "/about" },
    { name: tNav("products"), href: "/products", hasDropdown: true },
    { name: tNav("capabilities"), href: "/capabilities" },
    { name: tNav("quality"), href: "/quality" },
    { name: tNav("exportMarkets"), href: "/export-markets" },
    { name: tNav("contact"), href: "/contact" },
  ];

  const localize = (href: string) => buildLocalizedHref(href, locale);

  const handleResetToEnglish = () => {
    if (typeof document !== "undefined") {
      document.cookie = `${LOCALE_COOKIE_NAME}=en; path=/; max-age=${
        60 * 60 * 24 * 365
      }; SameSite=Lax`;
    }
    router.push(pathnameWithoutLocale || "/");
    router.refresh();
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Load live localized catalog products for navigation dropdown
  useEffect(() => {
    let active = true;
    fetch(`/api/products?limit=25&locale=${encodeURIComponent(locale)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((resData) => {
        if (
          active &&
          resData?.success &&
          Array.isArray(resData.data) &&
          resData.data.length > 0
        ) {
          const liveList: NavProductItem[] = resData.data
            .filter((p: any) => p.status !== "Draft")
            .map((p: any) => ({
              id: p.id,
              name: p.localizedName || p.name,
              slug: p.slug,
              category: p.localizedCategoryName || p.category?.name || "Commodity",
              isPlanned: Boolean(p.isPlanned),
            }));
          if (liveList.length > 0) {
            setNavProducts(liveList);
          }
        }
      })
      .catch(() => {
        // Keep default catalog items
      });
    return () => {
      active = false;
    };
  }, [locale]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProductsDropdownOpen(false);
    setIsMobileProductsOpen(false);
  }, [rawPathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsProductsDropdownOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProductsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const openDesktopDropdown = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsProductsDropdownOpen(true);
  };

  const scheduleCloseDesktopDropdown = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = setTimeout(() => {
      setIsProductsDropdownOpen(false);
    }, 150);
  };

  return (
    <header className="sticky top-0 z-40 w-full transition-all duration-200">
      {/* Top Notification & Utility Bar */}
      <div className="bg-brand-primary text-brand-light text-xs border-b border-brand-secondary/40 py-2 hidden md:block">
        <MainContainer>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6 text-[11px] font-medium text-white/90">
              <a
                href={telHref}
                className="flex items-center gap-1.5 hover:text-brand-accent transition-colors"
                dir="ltr"
              >
                <Phone className="h-3 w-3 text-brand-accent" />
                <span>{settings.phone}</span>
              </a>
              <span className="flex items-center gap-1.5 text-white/70">
                <Clock className="h-3 w-3 text-brand-accent" />
                <span>
                  {tCommon("businessHoursLabel")}: {settings.businessHours}
                </span>
              </span>
              <span className="hidden lg:flex items-center gap-1 text-brand-accent/90">
                <ShieldCheck className="h-3 w-3" />
                <span>{tCommon("governmentRecognized")}</span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-white/70">
                {tCommon("languageLabel")}:
              </span>
              <LanguageSwitcher variant="compact" />
            </div>
          </div>
        </MainContainer>
      </div>

      {/* Transparent Machine-Assisted Draft Notice for Non-English Locales */}
      {locale !== "en" && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 py-1.5 text-[11px]">
          <MainContainer>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <AlertCircle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                <span>{tCommon("draftTranslationBadge")}</span>
              </span>
              <button
                type="button"
                onClick={handleResetToEnglish}
                className="inline-flex items-center gap-1 font-bold text-brand-primary hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{tCommon("returnToEnglish")}</span>
              </button>
            </div>
          </MainContainer>
        </div>
      )}

      {/* Main Navigation Bar */}
      <div
        className={cn(
          "w-full bg-white/95 backdrop-blur-md transition-all duration-300 border-b border-brand-border",
          isScrolled ? "shadow-card py-2.5" : "py-3.5"
        )}
      >
        <MainContainer>
          <div className="flex items-center justify-between gap-4">
            {/* Logo / Brand Name */}
            <Link href={localize("/")} className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
              <Image
                src="/images/logo-mark.png"
                alt="Mohanlal & Sons Exim Logo"
                width={84}
                height={56}
                priority
                className="h-9 sm:h-11 w-auto object-contain shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col text-start">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-brand-primary uppercase group-hover:text-brand-secondary transition-colors">
                  {tCommon("companyShort")}
                </span>
                <span className="text-[10px] sm:text-[11px] font-medium tracking-wider text-brand-muted uppercase">
                  {tCommon("companySub")}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center space-x-1 lg:space-x-1.5">
              {navLinks.map((link) => {
                const isActive =
                  pathnameWithoutLocale === link.href ||
                  (link.href !== "/" &&
                    pathnameWithoutLocale.startsWith(link.href));

                if (link.hasDropdown) {
                  return (
                    <div
                      key={link.href}
                      ref={dropdownRef}
                      className="relative"
                      onMouseEnter={openDesktopDropdown}
                      onMouseLeave={scheduleCloseDesktopDropdown}
                    >
                      <div
                        className={cn(
                          "inline-flex items-center rounded-md transition-colors",
                          isActive || isProductsDropdownOpen
                            ? "text-brand-primary bg-brand-light font-semibold"
                            : "text-brand-dark/80 hover:text-brand-primary hover:bg-brand-bg"
                        )}
                      >
                        <Link
                          href={localize(link.href)}
                          className="ps-3 pe-1 py-1.5 text-xs sm:text-[13px] font-medium"
                        >
                          {link.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setIsProductsDropdownOpen((prev) => !prev)
                          }
                          aria-expanded={isProductsDropdownOpen}
                          aria-haspopup="menu"
                          aria-label={tNav("exportCommodities")}
                          className="pe-2 ps-0.5 py-1.5 focus:outline-none"
                        >
                          <ChevronDown
                            className={cn(
                              "h-3.5 w-3.5 transition-transform duration-200",
                              isProductsDropdownOpen ? "rotate-180" : ""
                            )}
                          />
                        </button>
                      </div>

                      {isProductsDropdownOpen && (
                        <div
                          role="menu"
                          aria-label={tNav("exportCommodities")}
                          className="absolute start-0 top-full mt-2 w-80 sm:w-96 rounded-xl border border-brand-border bg-white shadow-elevated p-2 z-50 text-start"
                        >
                          <div className="flex items-center justify-between px-3 py-2 border-b border-brand-border/70 mb-1">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted flex items-center gap-1.5">
                              <Package className="h-3.5 w-3.5 text-brand-primary" />
                              {tNav("exportCommodities")}
                            </span>
                            <Link
                              href={localize("/products")}
                              onClick={() => setIsProductsDropdownOpen(false)}
                              className="text-[11px] font-semibold text-brand-primary hover:text-brand-accent inline-flex items-center gap-1"
                            >
                              <span>{tNav("viewAll")}</span>
                              <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>

                          <div className="max-h-80 overflow-y-auto divide-y divide-brand-border/40 pe-0.5">
                            {navProducts.map((prod) => {
                              const isProdActive =
                                pathnameWithoutLocale === `/products/${prod.slug}`;
                              return (
                                <Link
                                  key={prod.id}
                                  href={localize(`/products/${prod.slug}`)}
                                  role="menuitem"
                                  onClick={() =>
                                    setIsProductsDropdownOpen(false)
                                  }
                                  className={cn(
                                    "flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg transition-colors",
                                    isProdActive
                                      ? "bg-brand-light text-brand-primary"
                                      : "hover:bg-brand-bg text-brand-dark"
                                  )}
                                >
                                  <div className="min-w-0">
                                    <span className="block text-xs font-semibold truncate">
                                      {prod.name}
                                    </span>
                                    <span className="block text-[11px] text-brand-muted truncate">
                                      {prod.category}
                                    </span>
                                  </div>
                                  {prod.isPlanned ? (
                                    <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-brand-accent/15 text-[#3B6B0D] border border-brand-accent/35">
                                      {tCommon("plannedProduct")}
                                    </span>
                                  ) : (
                                    <ArrowRight className="h-3.5 w-3.5 text-brand-muted shrink-0" />
                                  )}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={localize(link.href)}
                    className={cn(
                      "px-3 py-1.5 rounded-md text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap",
                      isActive
                        ? "text-brand-primary bg-brand-light font-semibold"
                        : "text-brand-dark/80 hover:text-brand-primary hover:bg-brand-bg"
                    )}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action & Mobile Controls */}
            <div className="flex items-center gap-2.5">
              <div className="md:hidden">
                <LanguageSwitcher variant="compact" />
              </div>

              <Link
                href={localize("/get-a-quote")}
                className="hidden sm:inline-block"
              >
                <Button
                  variant="accent"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  className="font-semibold shadow-subtle"
                >
                  {tNav("getQuote")}
                </Button>
              </Link>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                className="xl:hidden p-2 rounded-md text-brand-dark hover:bg-brand-light border border-brand-border focus:outline-none"
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6 text-brand-primary" />
                ) : (
                  <Menu className="h-6 w-6 text-brand-dark" />
                )}
              </button>
            </div>
          </div>
        </MainContainer>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="xl:hidden fixed inset-x-0 top-[60px] sm:top-[70px] bottom-0 bg-black/40 backdrop-blur-sm z-50 animate-in fade-in duration-200">
          <div className="bg-white border-b border-brand-border p-5 max-h-[85vh] overflow-y-auto shadow-elevated">
            <Link href={localize("/get-a-quote")} className="block mb-4">
              <Button
                variant="accent"
                size="md"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="font-bold shadow-gold"
              >
                {tNav("requestQuoteLong")}
              </Button>
            </Link>

            <nav className="flex flex-col space-y-1 py-2 border-y border-brand-border/60">
              {navLinks.map((link) => {
                const isActive =
                  pathnameWithoutLocale === link.href ||
                  (link.href !== "/" &&
                    pathnameWithoutLocale.startsWith(link.href));

                if (link.hasDropdown) {
                  return (
                    <div key={link.href} className="space-y-1">
                      <div
                        className={cn(
                          "rounded-lg flex items-center justify-between transition-colors",
                          isActive
                            ? "bg-brand-primary text-white font-semibold"
                            : "text-brand-dark hover:bg-brand-light"
                        )}
                      >
                        <Link
                          href={localize(link.href)}
                          className="flex-1 px-3 py-2.5 text-sm font-medium text-start"
                        >
                          {link.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setIsMobileProductsOpen((prev) => !prev)
                          }
                          aria-expanded={isMobileProductsOpen}
                          aria-label={tNav("exportCommodities")}
                          className="px-3 py-2.5 focus:outline-none"
                        >
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform duration-200",
                              isMobileProductsOpen ? "rotate-180" : ""
                            )}
                          />
                        </button>
                      </div>

                      {isMobileProductsOpen && (
                        <div className="ms-3 ps-3 border-s-2 border-brand-border space-y-1 py-1 text-start">
                          <Link
                            href={localize("/products")}
                            className="block px-3 py-1.5 rounded-md text-xs font-bold text-brand-primary hover:bg-brand-light"
                          >
                            {tNav("allCommodities")} &rarr;
                          </Link>
                          {navProducts.map((prod) => (
                            <Link
                              key={prod.id}
                              href={localize(`/products/${prod.slug}`)}
                              className={cn(
                                "flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors",
                                pathnameWithoutLocale ===
                                  `/products/${prod.slug}`
                                  ? "bg-brand-light text-brand-primary font-semibold"
                                  : "text-brand-dark hover:bg-brand-bg"
                              )}
                            >
                              <span className="truncate pe-2">{prod.name}</span>
                              {prod.isPlanned && (
                                <span className="shrink-0 text-[10px] font-semibold text-[#3B6B0D]">
                                  {tCommon("plannedProduct")}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={localize(link.href)}
                    className={cn(
                      "px-3 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-between",
                      isActive
                        ? "bg-brand-primary text-white font-semibold"
                        : "text-brand-dark hover:bg-brand-light"
                    )}
                  >
                    <span>{link.name}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                  </Link>
                );
              })}
            </nav>

            {/* Language Selection inside Mobile Menu */}
            <div className="mt-4 pt-2 text-start">
              <span className="block text-xs font-semibold text-brand-muted uppercase tracking-wider mb-2">
                {tNav("chooseLanguage")}
              </span>
              <LanguageSwitcher variant="mobile" />
            </div>

            {/* Quick Contact Info */}
            <div className="mt-6 pt-4 border-t border-brand-border text-xs text-brand-muted space-y-2 text-start">
              <div className="font-semibold text-brand-dark">
                {tNav("directHelpline")}:
              </div>
              <a
                href={telHref}
                className="flex items-center gap-2 text-brand-primary font-bold hover:underline"
                dir="ltr"
              >
                <Phone className="h-4 w-4 text-brand-accent" />
                <span>{settings.phone}</span>
              </a>
              <div className="flex items-center gap-2 text-[11px] text-brand-muted">
                <Clock className="h-3.5 w-3.5 text-brand-secondary" />
                <span>
                  {tCommon("businessHoursLabel")}: {settings.businessHours}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
