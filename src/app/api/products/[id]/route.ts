import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ProductSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";
import {
  normalizeProductImages,
  resolveProductCategoryId,
  cleanupCloudinaryAssets,
} from "@/lib/productMedia";

export const dynamic = "force-dynamic";

/**
 * GET /api/products/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ id: params.id }, { slug: params.id }],
      },
      include: {
        category: true,
        images: { orderBy: { displayOrder: "asc" } },
        translations: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: product });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch product" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/products/[id]
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth(request, "products:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const body = await request.json();
    const validated = ProductSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: validated.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { imageUrl, images, ...data } = validated.data;

    const existingProduct = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true },
    });

    if (!existingProduct) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    const resolvedCategoryId = await resolveProductCategoryId(data.categoryId);
    if (!resolvedCategoryId) {
      return NextResponse.json(
        {
          success: false,
          error: "Selected product category does not exist in PostgreSQL.",
        },
        { status: 400 }
      );
    }

    const normalizedImages = normalizeProductImages(images, imageUrl, data.name);

    // Identify any Cloudinary public IDs that were removed from this product gallery
    const incomingPublicIds = new Set(
      normalizedImages
        .map((img) => img.cloudinaryPublicId)
        .filter((id): id is string => Boolean(id))
    );
    const removedCloudinaryIds = existingProduct.images
      .map((img) => img.cloudinaryPublicId)
      .filter((id): id is string => Boolean(id && !incomingPublicIds.has(id)));

    const updated = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({
        where: { productId: params.id },
      });

      return tx.product.update({
        where: { id: params.id },
        data: {
          name: data.name,
          slug: data.slug,
          categoryId: resolvedCategoryId,
          shortDescription: data.shortDescription,
          description: data.description,
          origin: data.origin,
          variety: data.variety,
          sizeGrading: data.sizeGrading,
          qualityParameters: data.qualityParameters,
          packagingOptions: data.packagingOptions,
          moq: data.moq,
          containerCapacity: data.containerCapacity,
          seasonality: data.seasonality,
          storageTemperature: data.storageTemperature,
          shelfLife: data.shelfLife,
          status: data.status,
          isPlanned: data.isPlanned,
          images: {
            create: normalizedImages.map((img) => ({
              url: img.url,
              cloudinaryPublicId: img.cloudinaryPublicId,
              altText: img.altText,
              isPrimary: img.isPrimary,
              displayOrder: img.displayOrder,
            })),
          },
        },
        include: {
          category: true,
          images: { orderBy: { displayOrder: "asc" } },
        },
      });
    });

    // Cleanup deleted gallery images from Cloudinary outside the DB transaction
    await cleanupCloudinaryAssets(removedCloudinaryIds);

    await recordActivityLog({
      userId: user.id,
      action: "UPDATE_PRODUCT",
      entityType: "Product",
      entityId: updated.id,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      details: {
        name: updated.name,
        imageCount: normalizedImages.length,
        removedAssetsCount: removedCloudinaryIds.length,
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Product updated successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update product" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/products/[id]
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth(request, "products:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const existing = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    const deleted = await prisma.product.delete({
      where: { id: params.id },
    });

    await cleanupCloudinaryAssets(existing.images.map((img) => img.cloudinaryPublicId));

    await recordActivityLog({
      userId: user.id,
      action: "DELETE_PRODUCT",
      entityType: "Product",
      entityId: deleted.id,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      details: { name: deleted.name, slug: deleted.slug },
    });

    return NextResponse.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to delete product";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
