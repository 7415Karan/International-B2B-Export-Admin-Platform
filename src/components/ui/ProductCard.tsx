"use client";

import React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, Globe2 } from "lucide-react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { OptimizedImage } from "./OptimizedImage";
import { buildDefaultProductAltText } from "@/lib/imageUtils";
import { buildLocalizedHref } from "@/i18n/config";
import { cn } from "@/lib/utils";

export interface ProductCardProps {
  id?: string;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  imageUrl: string;
  imageAlt?: string;
  origin?: string;
  grade?: string;
  packaging?: string;
  isPlanned?: boolean;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  slug,
  name,
  category,
  shortDescription,
  imageUrl,
  imageAlt,
  origin = "India",
  grade,
  packaging,
  isPlanned = false,
  className,
}) => {
  const locale = useLocale();
  const t = useTranslations("Common");

  return (
    <div
      className={cn(
        "group brand-card flex flex-col overflow-hidden bg-white hover:border-brand-accent/50 transition-all duration-300",
        className
      )}
    >
      {/* Image container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-brand-light">
        <OptimizedImage
          src={imageUrl}
          alt={imageAlt || buildDefaultProductAltText(name, 0, true)}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          cloudinaryOptions={{ width: 800, crop: "limit" }}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <Badge
            variant="primary"
            className="bg-white/90 backdrop-blur-sm shadow-sm text-brand-primary"
          >
            {category}
          </Badge>
          {isPlanned && (
            <Badge variant="accent" className="shadow-sm">
              {t("plannedProduct")}
            </Badge>
          )}
        </div>

        {/* Origin Pill */}
        <div className="absolute bottom-3 start-3 flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/60 backdrop-blur-sm text-[11px] font-medium text-white">
          <Globe2 className="h-3 w-3 text-brand-accent" />
          <span>
            {t("origin")}: {origin}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5 text-start">
        <h3 className="text-lg font-bold text-brand-dark group-hover:text-brand-primary transition-colors line-clamp-1 mb-1.5">
          {name}
        </h3>

        <p className="text-xs sm:text-sm text-brand-muted line-clamp-2 leading-relaxed mb-4 flex-1">
          {shortDescription}
        </p>

        {/* Specs highlights */}
        {(grade || packaging) && (
          <div className="mb-4 pt-3 border-t border-brand-border/60 grid grid-cols-2 gap-2 text-start">
            {grade && (
              <div>
                <span className="block text-[10px] uppercase font-bold text-brand-muted tracking-wider">
                  {t("gradeSize")}
                </span>
                <span className="text-xs font-semibold text-brand-dark line-clamp-1">
                  {grade}
                </span>
              </div>
            )}
            {packaging && (
              <div>
                <span className="block text-[10px] uppercase font-bold text-brand-muted tracking-wider">
                  {t("packaging")}
                </span>
                <span className="text-xs font-semibold text-brand-dark line-clamp-1">
                  {packaging}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Link
            href={buildLocalizedHref(`/products/${slug}`, locale)}
            className="w-full"
          >
            <Button variant="secondary" size="sm" fullWidth>
              {t("viewDetails")}
            </Button>
          </Link>
          <Link
            href={buildLocalizedHref(
              `/get-a-quote?product=${encodeURIComponent(name)}`,
              locale
            )}
            className="w-full"
          >
            <Button
              variant="primary"
              size="sm"
              fullWidth
              rightIcon={<ArrowRight className="h-3 w-3" />}
            >
              {t("enquire")}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
