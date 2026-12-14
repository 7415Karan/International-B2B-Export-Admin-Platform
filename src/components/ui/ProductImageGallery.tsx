"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Globe2, ChevronLeft, ChevronRight } from "lucide-react";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { buildDefaultProductAltText } from "@/lib/imageUtils";
import { cn } from "@/lib/utils";

export interface ShowcaseImage {
  url: string;
  altText?: string | null;
}

interface ProductImageGalleryProps {
  images: ShowcaseImage[];
  productName: string;
  origin: string;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  images,
  productName,
  origin,
}) => {
  const tCommon = useTranslations("Common");
  const safeImages: ShowcaseImage[] =
    images && images.length > 0
      ? images
      : [
          {
            url: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=1000&q=80",
            altText: buildDefaultProductAltText(productName, 0, true),
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const current = safeImages[activeIndex] || safeImages[0];
  const activeAlt =
    current.altText?.trim() ||
    buildDefaultProductAltText(productName, activeIndex, activeIndex === 0);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4">
      {/* Main Showcase Stage */}
      <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-brand-border bg-brand-light shadow-card group">
        <OptimizedImage
          key={current.url}
          src={current.url}
          alt={activeAlt}
          fill
          priority={activeIndex === 0}
          sizes="(max-width: 1024px) 100vw, 45vw"
          cloudinaryOptions={{ width: 1200, crop: "limit" }}
          className="object-cover transition-opacity duration-300"
        />

        {/* Origin Badge */}
        <div className="absolute bottom-3 start-3 bg-black/65 backdrop-blur-sm px-3 py-1 rounded text-[11px] font-semibold text-white flex items-center gap-1.5 z-10">
          <Globe2 className="h-3.5 w-3.5 text-brand-accent" />
          <span>{tCommon("origin")}: {origin}</span>
        </div>

        {/* Counter & Navigation Arrows when multiple photos exist */}
        {safeImages.length > 1 && (
          <>
            <div className="absolute bottom-3 right-3 bg-black/65 backdrop-blur-sm px-2.5 py-1 rounded text-[11px] font-semibold text-white z-10">
              {activeIndex + 1} / {safeImages.length}
            </div>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous commodity image"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-brand-dark shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-white z-10"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next commodity image"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-brand-dark shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-white z-10"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Interactive Thumbnails */}
      {safeImages.length > 1 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3" role="tablist" aria-label="Product gallery thumbnails">
          {safeImages.map((img, idx) => {
            const isSelected = idx === activeIndex;
            const thumbAlt =
              img.altText?.trim() ||
              buildDefaultProductAltText(productName, idx, idx === 0);

            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`View photo ${idx + 1}: ${thumbAlt}`}
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "relative aspect-square rounded-lg overflow-hidden border bg-brand-light transition-all focus:outline-none focus:ring-2 focus:ring-brand-accent",
                  isSelected
                    ? "border-brand-primary ring-2 ring-brand-primary shadow-subtle"
                    : "border-brand-border opacity-80 hover:opacity-100 hover:border-brand-secondary"
                )}
              >
                <OptimizedImage
                  src={img.url}
                  alt={thumbAlt}
                  fill
                  sizes="160px"
                  cloudinaryOptions={{ width: 320, height: 320, crop: "fill" }}
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
