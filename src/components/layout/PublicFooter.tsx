"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  Phone,
  Clock,
  Mail,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Globe2,
} from "lucide-react";
import { MainContainer } from "../ui/Container";
import { LanguageSwitcher } from "../ui/LanguageSwitcher";
import { useSiteSettings } from "../providers/SiteSettingsContext";
import { buildLocalizedHref } from "@/i18n/config";
import { isRealEmail, sanitizeWhatsAppDigits } from "@/lib/siteConfig";

export const PublicFooter: React.FC = () => {
  const settings = useSiteSettings();
  const locale = useLocale();
  const t = useTranslations("Footer");
  const tNav = useTranslations("Nav");
  const tCommon = useTranslations("Common");
  const tHome = useTranslations("Home");
  const hasRealEmail = isRealEmail(settings.officialEmail);
  const telHref = `tel:+${sanitizeWhatsAppDigits(settings.phone)}`;

  const localize = (href: string) => buildLocalizedHref(href, locale);

  const quickLinks = [
    { name: tNav("about"), href: "/about" },
    { name: tNav("capabilities"), href: "/capabilities" },
    { name: tNav("quality"), href: "/quality" },
    { name: tNav("exportMarkets"), href: "/export-markets" },
    { name: tNav("getQuote"), href: "/get-a-quote" },
    { name: tNav("contact"), href: "/contact" },
  ];

  const productCategories = [
    { name: tHome("catGarlic"), href: "/products?category=garlic" },
    { name: tHome("catOnion"), href: "/products?category=onion" },
    { name: tHome("catFruits"), href: "/products?category=fruits" },
    { name: tHome("catVegetables"), href: "/products?category=vegetables" },
    { name: tHome("catDehydrated"), href: "/products?category=dehydrated" },
  ];

  const legalLinks = [
    { name: t("legal.privacy"), href: "/privacy-policy" },
    { name: t("legal.terms"), href: "/terms-and-conditions" },
    { name: t("legal.disclaimer"), href: "/disclaimer" },
    { name: t("legal.cookies"), href: "/cookie-policy" },
    { name: t("legal.dataUsage"), href: "/data-usage" },
  ];

  return (
    <footer className="bg-brand-primary text-white border-t border-brand-secondary/40">
      {/* Upper Footer: Main Column Grid */}
      <div className="py-14 sm:py-16 border-b border-brand-secondary/30">
        <MainContainer>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 text-start">
            {/* Column 1: Company Profile */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-white rounded-lg px-2 py-1.5 shadow-subtle shrink-0">
                  <Image
                    src="/images/logo-mark.png"
                    alt="Mohanlal & Sons Exim Logo"
                    width={84}
                    height={56}
                    className="h-8 w-auto object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-base font-extrabold tracking-tight text-white uppercase">
                    {tCommon("companyShort")}
                  </h3>
                  <p className="text-[11px] font-medium tracking-wider text-brand-accent uppercase">
                    {tCommon("companySub")}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-brand-light/80 leading-relaxed max-w-md">
                {t("description")}
              </p>

              <div className="pt-2 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-brand-light/90">
                  <ShieldCheck className="h-4 w-4 text-brand-accent shrink-0" />
                  <span>{t("foodSafetyTag")}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-brand-light/90">
                  <Globe2 className="h-4 w-4 text-brand-accent shrink-0" />
                  <span>{t("multilingualTag")}</span>
                </div>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-4">
                {t("companyLinks")}
              </h4>
              <ul className="space-y-2.5 text-xs text-brand-light/80">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={localize(link.href)}
                      className="hover:text-white inline-flex items-center gap-1.5 transition-all"
                    >
                      <ArrowRight className="h-2.5 w-2.5 text-brand-accent/70" />
                      <span>{link.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Agricultural Categories */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-4">
                {t("exportCatalog")}
              </h4>
              <ul className="space-y-2.5 text-xs text-brand-light/80">
                {productCategories.map((cat) => (
                  <li key={cat.href}>
                    <Link
                      href={localize(cat.href)}
                      className="hover:text-white inline-flex items-center gap-1.5 transition-all"
                    >
                      <ArrowRight className="h-2.5 w-2.5 text-brand-accent/70" />
                      <span>{cat.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Contact & Office Details */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-4">
                {t("headquarters")}
              </h4>
              <ul className="space-y-3 text-xs text-brand-light/80">
                <li className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] text-white/60 uppercase font-semibold">
                      {t("helplineTitle")}
                    </span>
                    <a
                      href={telHref}
                      dir="ltr"
                      className="text-white font-bold hover:text-brand-accent transition-colors"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <Clock className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] text-white/60 uppercase font-semibold">
                      {t("hoursTitle")}
                    </span>
                    <span>{settings.businessHours}</span>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <Mail className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] text-white/60 uppercase font-semibold">
                      {t("officialEmailTitle")}
                    </span>
                    {hasRealEmail ? (
                      <a
                        href={`mailto:${settings.officialEmail}`}
                        className="text-white font-semibold hover:text-brand-accent transition-colors break-all"
                      >
                        {settings.officialEmail}
                      </a>
                    ) : (
                      <span className="italic text-white/60">
                        {settings.officialEmail}
                      </span>
                    )}
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <MapPin className="h-4 w-4 text-brand-accent shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] text-white/60 uppercase font-semibold">
                      {t("registeredOfficeTitle")}
                    </span>
                    <span
                      className={
                        settings.registeredAddress.includes("[")
                          ? "italic text-white/60"
                          : "text-white/90"
                      }
                    >
                      {settings.registeredAddress}
                    </span>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </MainContainer>
      </div>

      {/* Middle Footer: International Language Bar */}
      <div className="py-4 bg-[#123d2a] border-b border-brand-secondary/30">
        <MainContainer>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-brand-light/80">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-brand-accent" />
              <span>{t("switchLanguagePrompt")}</span>
            </div>
            <LanguageSwitcher variant="compact" />
          </div>
        </MainContainer>
      </div>

      {/* Bottom Footer: Legal & Copyright */}
      <div className="py-6 bg-[#0e3223] text-xs text-brand-light/70">
        <MainContainer>
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <p className="text-center lg:text-start">
              &copy; {new Date().getFullYear()} {tCommon("companyFull")}.{" "}
              {t("rightsReserved")}
            </p>

            <ul className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-[11px]">
              {legalLinks.map((legal) => (
                <li key={legal.href}>
                  <Link
                    href={localize(legal.href)}
                    className="hover:text-brand-accent transition-colors"
                  >
                    {legal.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </MainContainer>
      </div>
    </footer>
  );
};
