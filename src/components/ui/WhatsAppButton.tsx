"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { MessageCircle, X } from "lucide-react";
import { useSiteSettings } from "@/components/providers/SiteSettingsContext";
import { sanitizeWhatsAppDigits } from "@/lib/siteConfig";

export const WhatsAppButton: React.FC = () => {
  const [showTooltip, setShowTooltip] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("WhatsApp");
  const settings = useSiteSettings();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const phoneNumber = sanitizeWhatsAppDigits(settings.whatsapp);
  const defaultMessage = encodeURIComponent(settings.whatsappWelcomeMsg);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${defaultMessage}`;

  return (
    <div className="fixed bottom-6 end-6 z-50 flex items-center gap-3">
      {showTooltip && (
        <div className="hidden sm:flex flex-col bg-white border border-brand-border rounded-xl shadow-elevated p-3.5 max-w-xs animate-in fade-in duration-200 text-start">
          <div className="flex items-center justify-between gap-4 mb-1">
            <span className="text-xs font-bold text-brand-dark">
              {t("tooltipTitle")}
            </span>
            <button
              onClick={() => setShowTooltip(false)}
              className="text-brand-muted hover:text-brand-dark p-0.5 rounded"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <p className="text-[11px] text-brand-muted leading-tight mb-2">
            {t("tooltipBody")}
          </p>
          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded w-fit">
            • {settings.businessHours}
          </span>
        </div>
      )}

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("ariaLabel")}
        onMouseEnter={() => setShowTooltip(true)}
        className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-elevated hover:bg-[#20ba59] hover:scale-105 active:scale-95 transition-all duration-200"
      >
        <span className="absolute -top-1 -end-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white" />
        </span>
        <MessageCircle className="h-7 w-7 fill-white text-[#25D366]" />
      </a>
    </div>
  );
};
