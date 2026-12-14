import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CategorySchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";

export const dynamic = "force-dynamic";

/**
 * GET /api/categories
 * List all categories with product counts
 */
export async function GET() {
  try {
    const categories = await prisma.productCategory.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { displayOrder: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: categories.map((c) => ({
        ...c,
        productCount: c._count.products,
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/categories
 * Create a new agricultural product category
 */
export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, "products:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const body = await request.json();
    const validated = CategorySchema.safeParse(body);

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

    const category = await prisma.productCategory.create({
      data: validated.data,
    });

    await prisma.activityLog.create({
      data: {
        action: "CREATE_CATEGORY",
        entityType: "ProductCategory",
        entityId: category.id,
        details: { name: category.name, slug: category.slug },
      },
    });

    return NextResponse.json(
      { success: true, data: category, message: "Category created successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Category slug or name already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: error.message || "Failed to create category" },
      { status: 500 }
    );
  }
}

