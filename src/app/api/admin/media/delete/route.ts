import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { recordActivityLog } from "@/lib/activityLog";
import {
  deleteImageFromCloudinary,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

const DeleteMediaSchema = z.object({
  publicId: z
    .string()
    .regex(/^[a-zA-Z0-9/_.-]+$/, "Invalid Cloudinary public ID format")
    .optional(),
  productImageId: z.string().min(1).optional(),
});

async function handleDeleteMedia(request: NextRequest) {
  const auth = await requireAuth(request, "products:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const body = await request.json();
    const parsed = DeleteMediaSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid delete media payload",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    let { publicId } = parsed.data;
    const { productImageId } = parsed.data;

    if (!publicId && !productImageId) {
      return NextResponse.json(
        { success: false, error: "Either publicId or productImageId is required." },
        { status: 400 }
      );
    }

    // Look up and remove DB ProductImage row if productImageId supplied
    if (productImageId) {
      try {
        const existing = await prisma.productImage.findUnique({
          where: { id: productImageId },
        });
        if (existing) {
          if (!publicId && existing.cloudinaryPublicId) {
            publicId = existing.cloudinaryPublicId;
          }
          await prisma.productImage.delete({
            where: { id: productImageId },
          });
        }
      } catch (dbErr) {
        console.warn("Could not delete ProductImage row from DB:", dbErr);
      }
    }

    let cloudinaryResult = "skipped";
    if (publicId) {
      if (!isCloudinaryConfigured()) {
        return NextResponse.json(
          {
            success: false,
            error: "Cloudinary credentials are not configured on the server.",
          },
          { status: 503 }
        );
      }
      const res = await deleteImageFromCloudinary(publicId);
      cloudinaryResult = res.result;
    }

    await recordActivityLog({
      userId: user.id,
      action: "DELETE_MEDIA",
      entityType: "ProductImage",
      entityId: productImageId || publicId || undefined,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      details: {
        publicId: publicId || undefined,
        productImageId: productImageId || undefined,
        cloudinaryResult,
      },
    });

    return NextResponse.json({
      success: true,
      result: cloudinaryResult,
      message: "Media asset removed successfully.",
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to delete media asset";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  return handleDeleteMedia(request);
}

export async function POST(request: NextRequest) {
  return handleDeleteMedia(request);
}
