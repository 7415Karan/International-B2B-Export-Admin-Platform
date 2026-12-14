import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CertificateSchema } from "@/lib/validations";
import { ADMIN_CERTIFICATES } from "@/data/adminMock";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    try {
      const certificates = await prisma.certificate.findMany({
        orderBy: { displayOrder: "asc" },
      });

      if (certificates.length > 0) {
        return NextResponse.json({ success: true, data: certificates });
      }
    } catch {
      // Fallback to static mock if DB connecting
    }

    // Return structured default/mock certificates
    return NextResponse.json({
      success: true,
      data: ADMIN_CERTIFICATES.map((c, idx) => ({
        id: c.id,
        title: c.name,
        issuingAuthority: c.issuer,
        type: c.type,
        status: c.status,
        validityDetails: c.expiry,
        displayOrder: idx + 1,
      })),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load certificates" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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
          error: "Validation error",
          details: validated.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const certData = validated.data;

    try {
      const created = await prisma.certificate.create({
        data: {
          title: certData.title,
          issuingAuthority: certData.issuingAuthority,
          type: certData.type,
          status: certData.status,
          validityDetails: certData.validityDetails,
          fileUrl: certData.fileUrl || null,
          cloudinaryPublicId: certData.cloudinaryPublicId || null,
        },
      });

      await recordActivityLog({
        userId: user.id,
        action: "CREATE_CERTIFICATE",
        entityType: "Certificate",
        entityId: created.id,
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        details: { title: created.title, issuer: created.issuingAuthority },
      });

      return NextResponse.json({ success: true, data: created }, { status: 201 });
    } catch (dbErr: unknown) {
      const msg =
        dbErr instanceof Error ? dbErr.message : "Database unavailable";
      return NextResponse.json(
        { success: false, error: msg },
        { status: 503 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create certificate" },
      { status: 500 }
    );
  }
}
