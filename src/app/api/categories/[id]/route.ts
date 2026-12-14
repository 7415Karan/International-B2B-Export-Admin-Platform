import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth(request, "products:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const deleted = await prisma.productCategory.delete({
      where: { id: params.id },
    });

    await prisma.activityLog.create({
      data: {
        action: "DELETE_CATEGORY",
        entityType: "ProductCategory",
        entityId: deleted.id,
        details: { name: deleted.name, slug: deleted.slug },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Category removed successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete category" },
      { status: 500 }
    );
  }
}
