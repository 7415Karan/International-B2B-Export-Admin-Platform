"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "./Badge";
import { buildLocalizedHref } from "@/i18n/config";
import { cn } from "@/lib/utils";

export interface CategoryCardProps {
  title: string;
  slug: string;
  description: string;
  imageUrl: string;
  itemCount?: string;
  isPlanned?: boolean;
  className?: string;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  title,
  slug,
  description,
  imageUrl,
  itemCount,
  isPlanned = false,
  className,
}) => {
  const locale = useLocale();
  const tCommon = useTranslations("Common");

  return (
    <Link
      href={buildLocalizedHref(`/products?category=${slug}`, locale)}
      className={cn(
        "group relative flex flex-col justify-end overflow-hidden rounded-xl border border-brand-border bg-brand-dark p-6 transition-all duration-300 hover:shadow-card hover:border-brand-accent/50 min-h-[300px]",
        className
      )}
    >
      {/* Background Image */}
      <Image
        src={imageUrl}
        alt={title}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover opacity-60 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:opacity-50"
      />

      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/50 to-transparent" />

      {/* Top Tag */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        {itemCount && (
          <span className="text-[11px] font-semibold text-white/90 bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20">
            {itemCount}
          </span>
        )}
        {isPlanned ? (
          <Badge variant="accent">{tCommon("plannedBadge")}</Badge>
        ) : (
          <span className="h-8 w-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white group-hover:bg-brand-accent group-hover:text-brand-dark transition-colors duration-200 ms-auto">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        )}
      </div>

      {/* Bottom Content */}
      <div className="relative z-10 text-start">
        <h3 className="text-xl font-bold text-white group-hover:text-brand-accent transition-colors mb-2">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-brand-light/80 line-clamp-2 leading-relaxed">
          {description}
        </p>
      </div>
    </Link>
  );
};
