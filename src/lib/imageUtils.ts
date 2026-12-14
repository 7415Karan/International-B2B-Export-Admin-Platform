/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - CLIENT-SAFE IMAGE & CLOUDINARY UTILS
 * Optimization URL builders, responsive sizing, ALT text helpers, and validation.
 * Safe for both Client Components and Server Components (contains zero secrets).
 * ==============================================================================
 */

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const ALLOWED_IMAGE_EXTENSIONS_LABEL = "JPG, PNG, WebP, or AVIF";
export const MAX_IMAGE_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PRODUCT_GALLERY_IMAGES = 8;

export const CONFIGURED_NEXT_IMAGE_HOSTS = new Set([
  "res.cloudinary.com",
  "images.unsplash.com",
]);

/**
 * Check whether an image URL uses a local path or a hostname configured in next.config.mjs
 */
export function isConfiguredNextImageHost(url: string): boolean {
  if (
    !url ||
    url.startsWith("/") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  ) {
    return true;
  }

  try {
    const parsed = new URL(url);
    return CONFIGURED_NEXT_IMAGE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: "fill" | "limit" | "fit" | "scale" | "thumb";
  quality?: "auto" | "auto:best" | "auto:good" | "auto:eco";
  format?: "auto" | "webp" | "avif" | "jpg" | "png";
}

/**
 * Check whether a URL is hosted on Cloudinary CDN
 */
export function isCloudinaryUrl(url?: string | null): boolean {
  if (!url) return false;
  return /^https?:\/\/res\.cloudinary\.com\//i.test(url);
}

/**
 * Inject Cloudinary optimization transformations (f_auto, q_auto, width, crop)
 * safely into any Cloudinary delivery URL for responsive B2B asset delivery.
 */
export function getOptimizedCloudinaryUrl(
  url: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!url || !isCloudinaryUrl(url)) {
    return url;
  }

  const uploadMarker = "/image/upload/";
  const markerIndex = url.indexOf(uploadMarker);
  if (markerIndex === -1) {
    return url;
  }

  const prefix = url.slice(0, markerIndex + uploadMarker.length);
  const suffix = url.slice(markerIndex + uploadMarker.length);

  // If URL already includes explicit transformation segment before v1234/ or folder/
  const firstSegment = suffix.split("/")[0] || "";
  const alreadyHasTransforms =
    firstSegment.includes("f_auto") ||
    firstSegment.includes("q_auto") ||
    firstSegment.includes("w_") ||
    firstSegment.includes("c_");

  if (alreadyHasTransforms) {
    return url;
  }

  const transforms: string[] = [
    `f_${options.format || "auto"}`,
    `q_${options.quality || "auto"}`,
    "dpr_auto",
  ];

  if (options.width) {
    transforms.push(`w_${options.width}`);
  }
  if (options.height) {
    transforms.push(`h_${options.height}`);
  }
  if (options.crop) {
    transforms.push(`c_${options.crop}`);
  } else if (options.width || options.height) {
    transforms.push("c_limit");
  }

  return `${prefix}${transforms.join(",")}/${suffix}`;
}

/**
 * Client-side pre-upload file validation for instant feedback
 */
export function validateImageFileClient(file: File): {
  valid: boolean;
  error?: string;
} {
  if (!file) {
    return { valid: false, error: "No file selected." };
  }

  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type.toLowerCase() as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: `Unsupported file type (${file.type || "unknown"}). Please upload ${ALLOWED_IMAGE_EXTENSIONS_LABEL}.`,
    };
  }

  if (file.size === 0) {
    return { valid: false, error: "The selected image file is empty." };
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size (${formatFileSize(file.size)}) exceeds the 5 MB limit.`,
    };
  }

  return { valid: true };
}

/**
 * Format bytes to readable KB / MB string
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Build meaningful, accessible, B2B SEO-ready ALT text for product images
 */
export function buildDefaultProductAltText(
  productName: string,
  index: number,
  isPrimary = false
): string {
  const cleanName = (productName || "Indian Agricultural Commodity").trim();
  if (isPrimary || index === 0) {
    return `${cleanName} — Primary Export Commodity Photograph`;
  }
  return `${cleanName} — Export Grading & Packaging View ${index + 1}`;
}
