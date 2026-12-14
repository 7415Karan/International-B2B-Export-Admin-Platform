"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Globe, ChevronDown, Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LOCALES_META,
  LOCALE_COOKIE_NAME,
  buildLocalizedHref,
  type LocaleMeta,
} from "@/i18n/config";

export type Language = LocaleMeta;
export const LANGUAGES = LOCALES_META;

interface LanguageSwitcherProps {
  currentLocale?: string;
  onLocaleChange?: (locale: string) => void;
  className?: string;
  variant?: "header" | "compact" | "mobile";
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  currentLocale,
  onLocaleChange,
  className,
  variant = "header",
}) => {
  const intlLocale = useLocale();
  const t = useTranslations("Common");
  const router = useRouter();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const effectiveLocale = currentLocale || intlLocale || "en";
  const activeLang =
    LANGUAGES.find((l) => l.code === effectiveLocale) || LANGUAGES[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSelect = (lang: Language) => {
    setIsOpen(false);

    // Persist cookie for 1 year
    if (typeof document !== "undefined") {
      document.cookie = `${LOCALE_COOKIE_NAME}=${lang.code}; path=/; max-age=${
        60 * 60 * 24 * 365
      }; SameSite=Lax`;
    }

    if (onLocaleChange) {
      onLocaleChange(lang.code);
      return;
    }

    // Navigate to locale-aware path preserving query parameters if present
    const currentSearch =
      typeof window !== "undefined" ? window.location.search : "";
    const targetPath = buildLocalizedHref(pathname || "/", lang.code);
    router.push(`${targetPath}${currentSearch}`);
    router.refresh();
  };

  if (variant === "mobile") {
    return (
      <div className={cn("space-y-2", className)}>
        {effectiveLocale !== "en" && (
          <button
            type="button"
            onClick={() => handleSelect(LANGUAGES[0])}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-brand-accent/20 text-brand-dark border border-brand-accent/40 hover:bg-brand-accent/30 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t("returnToEnglish")}</span>
          </button>
        )}
        <div className="grid grid-cols-2 gap-2 p-2 bg-brand-light/60 rounded-lg">
          {LANGUAGES.map((lang) => {
            const isCurrent = lang.code === effectiveLocale;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelect(lang)}
                className={cn(
                  "flex items-center justify-between px-3 py-2 text-xs rounded-md transition-colors text-start",
                  isCurrent
                    ? "bg-brand-primary text-white font-semibold"
                    : "bg-white text-brand-dark hover:bg-brand-light border border-brand-border/60"
                )}
              >
                <span>{lang.nativeName}</span>
                {isCurrent && (
                  <Check className="h-3.5 w-3.5 ms-1 text-brand-accent" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("relative inline-block text-start", className)}
      ref={dropdownRef}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors border border-brand-border bg-white text-brand-dark hover:border-brand-secondary/40 focus:outline-none focus:ring-2 focus:ring-brand-secondary/20",
          variant === "compact" && "px-2 py-1 text-[11px]"
        )}
      >
        <Globe className="h-3.5 w-3.5 text-brand-secondary shrink-0" />
        <span className="font-semibold">{activeLang.code.toUpperCase()}</span>
        <span className="hidden sm:inline text-brand-muted text-[11px]">
          ({activeLang.nativeName})
        </span>
        <ChevronDown
          className={cn(
            "h-3 w-3 text-brand-muted transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen && (
        <div className="absolute end-0 mt-1.5 w-60 rounded-lg border border-brand-border bg-white shadow-card py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="px-3 py-1.5 border-b border-brand-border/60 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
            {t("selectLanguage")}
          </div>

          {effectiveLocale !== "en" && (
            <div className="px-2 pt-1.5 pb-1 border-b border-brand-border/60">
              <button
                type="button"
                onClick={() => handleSelect(LANGUAGES[0])}
                className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold text-brand-primary bg-brand-light/70 hover:bg-brand-light transition-colors"
              >
                <RotateCcw className="h-3 w-3 shrink-0" />
                <span>{t("returnToEnglish")}</span>
              </button>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto py-1">
            {LANGUAGES.map((lang) => {
              const isSelected = lang.code === effectiveLocale;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 text-xs transition-colors text-start",
                    isSelected
                      ? "bg-brand-light font-semibold text-brand-primary"
                      : "text-brand-dark hover:bg-brand-bg hover:text-brand-primary"
                  )}
                >
                  <div className="flex flex-col">
                    <span className="font-medium">{lang.nativeName}</span>
                    <span className="text-[10px] text-brand-muted">
                      {lang.name}
                      {lang.dir === "rtl" ? " · RTL" : ""}
                    </span>
                  </div>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-brand-secondary shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
