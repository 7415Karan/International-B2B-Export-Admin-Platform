import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { EnquiryStatusUpdateSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";

export const dynamic = "force-dynamic";

/**
 * GET /api/enquiries/[id]
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth(request, "enquiries:read");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const enquiry = await prisma.enquiry.findFirst({
      where: {
        OR: [{ id: params.id }, { refNo: params.id }],
      },
      include: {
        attachments: true,
        statusHistory: { orderBy: { createdAt: "desc" } },
        productRel: {
          select: { id: true, name: true, slug: true, origin: true },
        },
      },
    });

    if (!enquiry) {
      return NextResponse.json(
        { success: false, error: "Enquiry not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: enquiry });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch enquiry dossier" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/enquiries/[id]
 * Update workflow status & internal notes
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireAuth(request, "enquiries:write");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const body = await request.json();
    const validated = EnquiryStatusUpdateSchema.safeParse(body);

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

    const current = await prisma.enquiry.findUnique({
      where: { id: params.id },
      select: { id: true, status: true, refNo: true, internalNotes: true },
    });

    if (!current) {
      return NextResponse.json(
        { success: false, error: "Enquiry record not found" },
        { status: 404 }
      );
    }

    const { status, internalNotes } = validated.data;

    const updated = await prisma.enquiry.update({
      where: { id: params.id },
      data: {
        status,
        internalNotes: internalNotes ?? current.internalNotes,
        statusHistory: {
          create: [
            {
              previousStatus: current.status,
              newStatus: status,
              notes: `Status transitioned from ${current.status} to ${status}`,
            },
          ],
        },
      },
      include: {
        statusHistory: { orderBy: { createdAt: "desc" } },
      },
    });

    await prisma.activityLog.create({
      data: {
        action: "UPDATE_ENQUIRY_STATUS",
        entityType: "Enquiry",
        entityId: updated.id,
        details: {
          refNo: updated.refNo,
          from: current.status,
          to: status,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: `Enquiry status updated to ${status}`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update enquiry status" },
      { status: 500 }
    );
  }
}
