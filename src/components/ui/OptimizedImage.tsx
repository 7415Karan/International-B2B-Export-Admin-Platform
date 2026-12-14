"use client";

import React, { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { ImageOff } from "lucide-react";
import {
  getOptimizedCloudinaryUrl,
  isConfiguredNextImageHost,
  type CloudinaryTransformOptions,
} from "@/lib/imageUtils";
import { cn } from "@/lib/utils";

export interface OptimizedImageProps extends Omit<ImageProps, "src" | "alt"> {
  src: string;
  alt: string;
  cloudinaryOptions?: CloudinaryTransformOptions;
  fallbackClassName?: string;
}

/**
 * Responsive Next.js Image wrapper with automatic Cloudinary delivery optimization
 * (f_auto, q_auto, dpr_auto) and graceful fallback state.
 */
export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  cloudinaryOptions,
  className,
  fallbackClassName,
  sizes,
  ...rest
}) => {
  const [hasError, setHasError] = useState(false);

  const optimizedSrc = getOptimizedCloudinaryUrl(src, {
    format: "auto",
    quality: "auto",
    ...cloudinaryOptions,
  });

  const shouldBypassOptimizer = !isConfiguredNextImageHost(optimizedSrc);

  if (!src || hasError) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-brand-light text-brand-muted p-4 text-center",
          rest.fill ? "absolute inset-0" : "w-full h-full min-h-[120px]",
          fallbackClassName
        )}
        role="img"
        aria-label={alt || "Agricultural commodity image unavailable"}
      >
        <ImageOff className="h-6 w-6 mb-1.5 opacity-50" />
        <span className="text-[11px] font-medium line-clamp-2 max-w-[180px]">
          {alt || "Image preview unavailable"}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={optimizedSrc}
      alt={alt}
      sizes={
        sizes || "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      }
      className={className}
      unoptimized={rest.unoptimized ?? shouldBypassOptimizer}
      onError={() => setHasError(true)}
      {...rest}
    />
  );
};
