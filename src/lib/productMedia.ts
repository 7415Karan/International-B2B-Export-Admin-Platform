/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - PRODUCT GALLERY MEDIA HELPERS
 * Shared database & Cloudinary synchronization helpers for product routes.
 * ==============================================================================
 */

import { prisma } from "@/lib/prisma";
import { type ProductImageInput } from "@/lib/validations";
import { buildDefaultProductAltText } from "@/lib/imageUtils";
import {
  deleteImageFromCloudinary,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";

export interface NormalizedProductImage {
  url: string;
  cloudinaryPublicId: string | null;
  altText: string;
  isPrimary: boolean;
  displayOrder: number;
}

/**
 * Normalize incoming gallery array (or legacy single imageUrl) into consistent
 * ProductImage persistence records with guaranteed primary flag & ALT text.
 */
export function normalizeProductImages(
  images: ProductImageInput[] | undefined,
  fallbackImageUrl: string | undefined,
  productName: string
): NormalizedProductImage[] {
  const source: ProductImageInput[] =
    images && images.length > 0
      ? images
      : fallbackImageUrl
      ? [
          {
            url: fallbackImageUrl,
            cloudinaryPublicId: null,
            altText: buildDefaultProductAltText(productName, 0, true),
            isPrimary: true,
            displayOrder: 1,
          },
        ]
      : [];

  if (source.length === 0) return [];

  let primaryIdx = source.findIndex((img) => img.isPrimary);
  if (primaryIdx === -1) primaryIdx = 0;

  return source.map((img, idx) => {
    const isPrimary = idx === primaryIdx;
    return {
      url: img.url.trim(),
      cloudinaryPublicId: img.cloudinaryPublicId?.trim() || null,
      altText:
        img.altText && img.altText.trim().length > 0
          ? img.altText.trim()
          : buildDefaultProductAltText(productName, idx, isPrimary),
      isPrimary,
      displayOrder: idx + 1,
    };
  });
}

/**
 * Resolve category identifier whether passed as DB cuid, slug, or category name
 */
export async function resolveProductCategoryId(
  categoryIdOrSlug: string
): Promise<string | null> {
  const category = await prisma.productCategory.findFirst({
    where: {
      OR: [
        { id: categoryIdOrSlug },
        { slug: categoryIdOrSlug },
        { name: categoryIdOrSlug },
      ],
    },
    select: { id: true },
  });

  return category?.id || null;
}

/**
 * Best-effort cleanup of orphaned Cloudinary assets after DB commit
 */
export async function cleanupCloudinaryAssets(
  publicIds: Array<string | null | undefined>
): Promise<void> {
  const uniqueIds = Array.from(
    new Set(publicIds.filter((id): id is string => Boolean(id && id.trim())))
  );

  if (uniqueIds.length === 0 || !isCloudinaryConfigured()) {
    return;
  }

  await Promise.allSettled(
    uniqueIds.map((id) => deleteImageFromCloudinary(id))
  );
}
