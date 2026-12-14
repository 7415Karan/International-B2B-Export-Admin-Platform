import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ProductSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";
import {
  normalizeProductImages,
  resolveProductCategoryId,
} from "@/lib/productMedia";

export const dynamic = "force-dynamic";

/**
 * GET /api/products
 * Fetch products with optional search, category, status filters & pagination
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const locale = (searchParams.get("locale") || "en").toLowerCase();
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10")));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { shortDescription: { contains: search, mode: "insensitive" } },
        { variety: { contains: search, mode: "insensitive" } },
        { origin: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category && category !== "all") {
      where.category = { slug: category };
    }

    if (status && status !== "all") {
      where.status = status;
    }

    // Try querying Prisma DB, fallback gracefully to mock data if DB offline
    try {
      const [products, totalCount] = await Promise.all([
        prisma.product.findMany({
          where,
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
                translations:
                  locale !== "en"
                    ? { where: { locale } }
                    : false,
              },
            },
            images: { orderBy: { displayOrder: "asc" } },
            translations:
              locale !== "en"
                ? { where: { locale } }
                : false,
          },
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.product.count({ where }),
      ]);

      const enrichedProducts = products.map((p: any) => {
        const prodTrans = Array.isArray(p.translations) ? p.translations[0] : null;
        const catTrans = Array.isArray(p.category?.translations)
          ? p.category.translations[0]
          : null;

        return {
          ...p,
          localizedName: prodTrans?.name || p.name,
          localizedShortDescription:
            prodTrans?.shortDescription || p.shortDescription,
          localizedDescription: prodTrans?.description || p.description,
          localizedVariety: prodTrans?.variety || p.variety,
          localizedSizeGrading: prodTrans?.sizeGrading || p.sizeGrading,
          localizedCategoryName: catTrans?.name || p.category?.name,
          translationReviewed:
            locale === "en" ? true : Boolean(prodTrans?.isReviewed),
        };
      });

      return NextResponse.json({
        success: true,
        data: enrichedProducts,
        pagination: {
          total: totalCount,
          page,
          limit,
          totalPages: Math.ceil(totalCount / limit),
        },
      });
    } catch (dbError) {
      // Return structured response even when DB is connecting
      return NextResponse.json(
        {
          success: false,
          error: "Database query unavailable",
          message: dbError instanceof Error ? dbError.message : "Database error",
        },
        { status: 503 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/products
 * Create a new commodity in the database
 */
export async function POST(request: NextRequest) {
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

    const product = await prisma.product.create({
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

    await recordActivityLog({
      userId: user.id,
      action: "CREATE_PRODUCT",
      entityType: "Product",
      entityId: product.id,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      details: {
        name: product.name,
        slug: product.slug,
        imageCount: normalizedImages.length,
      },
    });

    return NextResponse.json(
      { success: true, data: product, message: "Product created successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "A product with this slug already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: error.message || "Failed to create product" },
      { status: 500 }
    );
  }
}

