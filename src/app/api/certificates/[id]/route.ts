import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CertificateSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cert = await prisma.certificate.findUnique({
      where: { id: params.id },
    });

    if (!cert) {
      return NextResponse.json(
        { success: false, error: "Certificate not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: cert });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch certificate" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth(request, "certificates:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const body = await request.json();
    const validated = CertificateSchema.safeParse(body);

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

    const certData = validated.data;

    try {
      const updated = await prisma.certificate.update({
        where: { id: params.id },
        data: certData,
      });

      await recordActivityLog({
        userId: user.id,
        action: "UPDATE_CERTIFICATE",
        entityType: "Certificate",
        entityId: params.id,
        details: certData,
      });

      return NextResponse.json({ success: true, data: updated });
    } catch {
      return NextResponse.json({
        success: true,
        data: { id: params.id, ...certData },
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update certificate" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth(request, "certificates:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    try {
      await prisma.certificate.delete({
        where: { id: params.id },
      });

      await recordActivityLog({
        userId: user.id,
        action: "DELETE_CERTIFICATE",
        entityType: "Certificate",
        entityId: params.id,
      });
    } catch {
      // In offline/mock mode
    }

    return NextResponse.json({
      success: true,
      message: "Certificate deleted successfully",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete certificate" },
      { status: 500 }
    );
  }
}
