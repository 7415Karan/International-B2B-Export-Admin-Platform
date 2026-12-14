import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";
import { SUPPORTED_LOCALES } from "@/i18n/config";

export const dynamic = "force-dynamic";

const UpdateTranslationsSchema = z.object({
  locale: z.enum(SUPPORTED_LOCALES),
  products: z
    .array(
      z.object({
        productId: z.string().min(1),
        name: z.string().min(1),
        shortDescription: z.string().min(1),
        description: z.string().min(1),
        variety: z.string().optional(),
        sizeGrading: z.string().optional(),
        isReviewed: z.boolean().default(false),
      })
    )
    .optional(),
  categories: z
    .array(
      z.object({
        categoryId: z.string().min(1),
        name: z.string().min(1),
        description: z.string().optional(),
        isReviewed: z.boolean().default(false),
      })
    )
    .optional(),
});

/**
 * GET /api/admin/translations?locale=ar
 * Retrieve English source records + localized DB translations for editing & review tracking
 */
export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;

  const { searchParams } = new URL(request.url);
  const requestedLocale = (searchParams.get("locale") || "ar").toLowerCase();
  const locale = (SUPPORTED_LOCALES as readonly string[]).includes(requestedLocale)
    ? requestedLocale
    : "ar";

  try {
    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        include: {
          translations: { where: { locale } },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.productCategory.findMany({
        include: {
          translations: { where: { locale } },
        },
        orderBy: { displayOrder: "asc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      locale,
      data: {
        products: products.map((p) => {
          const tr = p.translations[0];
          return {
            productId: p.id,
            slug: p.slug,
            sourceName: p.name,
            sourceShortDescription: p.shortDescription,
            sourceDescription: p.description,
            sourceVariety: p.variety,
            sourceSizeGrading: p.sizeGrading,
            name: tr?.name || "",
            shortDescription: tr?.shortDescription || "",
            description: tr?.description || "",
            variety: tr?.variety || "",
            sizeGrading: tr?.sizeGrading || "",
            isReviewed: locale === "en" ? true : Boolean(tr?.isReviewed),
            hasTranslation: Boolean(tr),
          };
        }),
        categories: categories.map((c) => {
          const tr = c.translations[0];
          return {
            categoryId: c.id,
            slug: c.slug,
            sourceName: c.name,
            sourceDescription: c.description || "",
            name: tr?.name || "",
            description: tr?.description || "",
            isReviewed: locale === "en" ? true : Boolean(tr?.isReviewed),
            hasTranslation: Boolean(tr),
          };
        }),
      },
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load database translations";
    return NextResponse.json(
      { success: false, error: message },
      { status: 503 }
    );
  }
}

/**
 * PUT /api/admin/translations
 * Upsert translated product & category records and review flags into PostgreSQL
 */
export async function PUT(request: NextRequest) {
  const auth = await requireAuth(request, "products:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const body = await request.json();
    const parsed = UpdateTranslationsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { locale, products = [], categories = [] } = parsed.data;

    let updatedProductsCount = 0;
    let updatedCategoriesCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const item of products) {
        await tx.productTranslation.upsert({
          where: {
            productId_locale: {
              productId: item.productId,
              locale,
            },
          },
          update: {
            name: item.name.trim(),
            shortDescription: item.shortDescription.trim(),
            description: item.description.trim(),
            variety: item.variety?.trim() || null,
            sizeGrading: item.sizeGrading?.trim() || null,
            isReviewed: item.isReviewed,
          },
          create: {
            productId: item.productId,
            locale,
            name: item.name.trim(),
            shortDescription: item.shortDescription.trim(),
            description: item.description.trim(),
            variety: item.variety?.trim() || null,
            sizeGrading: item.sizeGrading?.trim() || null,
            isReviewed: item.isReviewed,
          },
        });
        updatedProductsCount++;
      }

      for (const cat of categories) {
        await tx.categoryTranslation.upsert({
          where: {
            categoryId_locale: {
              categoryId: cat.categoryId,
              locale,
            },
          },
          update: {
            name: cat.name.trim(),
            description: cat.description?.trim() || null,
            isReviewed: cat.isReviewed,
          },
          create: {
            categoryId: cat.categoryId,
            locale,
            name: cat.name.trim(),
            description: cat.description?.trim() || null,
            isReviewed: cat.isReviewed,
          },
        });
        updatedCategoriesCount++;
      }
    });

    await recordActivityLog({
      userId: user.id,
      action: "UPDATE_TRANSLATIONS",
      entityType: "ProductTranslation",
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      details: {
        locale,
        updatedProductsCount,
        updatedCategoriesCount,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Saved ${updatedProductsCount} product and ${updatedCategoriesCount} category translation(s) for ${locale.toUpperCase()}.`,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to save translations";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
