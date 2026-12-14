"use client";

import React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { MessageSquare, PhoneCall, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "./Button";
import { MainContainer } from "./Container";
import { useSiteSettings } from "../providers/SiteSettingsContext";
import { buildLocalizedHref } from "@/i18n/config";
import { sanitizeWhatsAppDigits } from "@/lib/siteConfig";
import { cn } from "@/lib/utils";

interface EnquiryCTAProps {
  className?: string;
  headline?: string;
  description?: string;
}

export const EnquiryCTA: React.FC<EnquiryCTAProps> = ({
  className,
  headline,
  description,
}) => {
  const settings = useSiteSettings();
  const locale = useLocale();
  const t = useTranslations("CTA");
  const waUrl = `https://wa.me/${sanitizeWhatsAppDigits(
    settings.whatsapp
  )}?text=${encodeURIComponent(settings.whatsappWelcomeMsg)}`;
  const telHref = `tel:+${sanitizeWhatsAppDigits(settings.phone)}`;

  return (
    <section
      className={cn(
        "relative overflow-hidden bg-brand-primary text-white py-16 sm:py-20",
        className
      )}
    >
      <div className="absolute -end-24 -top-24 h-96 w-96 rounded-full bg-brand-secondary/30 blur-3xl pointer-events-none" />
      <div className="absolute -start-24 -bottom-24 h-96 w-96 rounded-full bg-brand-accent/20 blur-3xl pointer-events-none" />

      <MainContainer>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 sm:gap-12">
          <div className="max-w-2xl text-start">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-brand-accent text-xs font-semibold mb-4 border border-white/10">
              <ShieldCheck className="h-4 w-4" />
              <span>{t("badge")}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white mb-4 leading-tight">
              {headline || t("headline")}
            </h2>
            <p className="text-brand-light/90 text-sm sm:text-base leading-relaxed mb-6">
              {description || t("description")}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-brand-light/75">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                {t("promptQuotes")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                {t("customPackaging")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                {t("directProcurement")}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col shrink-0 gap-3 sm:gap-4 w-full sm:w-auto">
            <Link
              href={buildLocalizedHref("/get-a-quote", locale)}
              className="w-full sm:w-auto"
            >
              <Button
                variant="accent"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="font-semibold shadow-gold"
              >
                {t("sendEnquiry")}
              </Button>
            </Link>

            <div className="flex items-center gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1"
              >
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  leftIcon={<MessageSquare className="h-4 w-4 text-emerald-600" />}
                  className="bg-white/10 text-white border-white/20 hover:bg-white hover:text-brand-primary"
                >
                  {t("whatsappChat")}
                </Button>
              </a>

              <a href={telHref} dir="ltr" className="flex-1">
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  leftIcon={<PhoneCall className="h-4 w-4 text-brand-accent" />}
                  className="bg-white/10 text-white border-white/20 hover:bg-white hover:text-brand-primary"
                >
                  {settings.phone}
                </Button>
              </a>
            </div>
          </div>
        </div>
      </MainContainer>
    </section>
  );
};
