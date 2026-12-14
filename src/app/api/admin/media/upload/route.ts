import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";
import {
  isCloudinaryConfigured,
  validateServerImageBuffer,
  uploadImageToCloudinary,
  deleteImageFromCloudinary,
} from "@/lib/cloudinary";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_FILE_SIZE_BYTES,
} from "@/lib/imageUtils";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/media/upload
 * Check server-side Cloudinary configuration readiness (never exposes secrets)
 */
export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, "products:write");
  if (auth instanceof NextResponse) return auth;

  return NextResponse.json({
    success: true,
    configured: isCloudinaryConfigured(),
    maxFileSizeBytes: MAX_IMAGE_FILE_SIZE_BYTES,
    allowedTypes: ALLOWED_IMAGE_MIME_TYPES,
  });
}

/**
 * POST /api/admin/media/upload
 * Secure server-side image upload (and optional atomic replacement) via Cloudinary.
 * Validates MIME type, binary magic bytes, and file size before streaming to Cloudinary.
 */
export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, "products:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        success: false,
        code: "CLOUDINARY_NOT_CONFIGURED",
        error:
          "Cloudinary image storage is not configured on the server. Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to your .env file.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = formData.get("folder")?.toString() || "products";
    const altText = formData.get("altText")?.toString() || "";
    const replacePublicId = formData.get("replacePublicId")?.toString() || "";

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "Please select a valid image file to upload." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const validation = validateServerImageBuffer(buffer, file.type);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error || "Invalid image file." },
        { status: 400 }
      );
    }

    // Upload new image first so an existing asset is never lost if upload fails
    const uploaded = await uploadImageToCloudinary(buffer, {
      mimeType: validation.detectedType || file.type,
      fileName: file.name,
      folder,
    });

    // Clean up replaced Cloudinary asset if requested
    let replacedDeleted = false;
    if (replacePublicId && replacePublicId.trim().length > 0) {
      try {
        const res = await deleteImageFromCloudinary(replacePublicId.trim());
        replacedDeleted = res.deleted;
      } catch (cleanupErr) {
        console.warn("Non-fatal error cleaning up replaced Cloudinary asset:", cleanupErr);
      }
    }

    await recordActivityLog({
      userId: user.id,
      action: replacePublicId ? "REPLACE_MEDIA" : "UPLOAD_MEDIA",
      entityType: "ProductImage",
      entityId: uploaded.publicId,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      details: {
        publicId: uploaded.publicId,
        format: uploaded.format,
        bytes: uploaded.bytes,
        replacedPublicId: replacePublicId || undefined,
        replacedDeleted,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          url: uploaded.secureUrl,
          cloudinaryPublicId: uploaded.publicId,
          altText: altText.trim(),
          width: uploaded.width,
          height: uploaded.height,
          format: uploaded.format,
          bytes: uploaded.bytes,
        },
        message: replacePublicId
          ? "Image replaced and optimized in Cloudinary"
          : "Image uploaded and optimized in Cloudinary",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to upload image to Cloudinary";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
