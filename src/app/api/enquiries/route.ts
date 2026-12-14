import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { EnquirySubmissionSchema } from "@/lib/validations";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";

export const dynamic = "force-dynamic";

/**
 * GET /api/enquiries
 * Retrieve enquiries with status filtering, search & pagination (Admin CRM)
 */
export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, "enquiries:read");
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "10")));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { refNo: { contains: search, mode: "insensitive" } },
        { buyerName: { contains: search, mode: "insensitive" } },
        { companyName: { contains: search, mode: "insensitive" } },
        { country: { contains: search, mode: "insensitive" } },
        { productName: { contains: search, mode: "insensitive" } },
      ];
    }

    if (status && status !== "all") {
      where.status = status;
    }

    try {
      const [enquiries, totalCount] = await Promise.all([
        prisma.enquiry.findMany({
          where,
          include: {
            attachments: true,
            statusHistory: { orderBy: { createdAt: "desc" }, take: 1 },
          },
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.enquiry.count({ where }),
      ]);

      return NextResponse.json({
        success: true,
        data: enquiries,
        pagination: {
          total: totalCount,
          page,
          limit,
          totalPages: Math.ceil(totalCount / limit),
        },
      });
    } catch (dbError) {
      return NextResponse.json(
        {
          success: false,
          error: "Database unavailable",
          message: dbError instanceof Error ? dbError.message : "Database error",
        },
        { status: 503 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch enquiries" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/enquiries
 * Public RFQ submission from international buyers
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = EnquirySubmissionSchema.safeParse(body);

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

    const data = validated.data;

    // Generate unique RFQ reference number e.g. MLE-RFQ-2026-9812
    const currentYear = new Date().getFullYear();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const refNo = `MLE-RFQ-${currentYear}-${randomSuffix}`;

    // Extract client IP address for anti-abuse logs
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    const enquiry = await prisma.enquiry.create({
      data: {
        refNo,
        buyerName: data.fullName,
        companyName: data.companyName,
        country: data.country,
        email: data.email,
        phone: data.phone,
        whatsapp: data.whatsapp || null,
        productId: data.productId || null,
        productName: data.productName,
        quantity: data.quantity,
        packaging: data.packaging,
        destinationPort: data.destinationPort,
        message: data.message,
        status: "New",
        ipAddress,
        statusHistory: {
          create: [
            {
              previousStatus: "INITIAL",
              newStatus: "New",
              notes: "Direct B2B RFQ submission via website portal",
            },
          ],
        },
      },
      include: {
        statusHistory: true,
      },
    });

    // Create system activity log
    await prisma.activityLog.create({
      data: {
        action: "SUBMIT_ENQUIRY",
        entityType: "Enquiry",
        entityId: enquiry.id,
        details: {
          refNo: enquiry.refNo,
          buyer: enquiry.buyerName,
          company: enquiry.companyName,
          product: enquiry.productName,
        },
        ipAddress,
      },
    });

    return NextResponse.json(
      {
        success: true,
        refNo: enquiry.refNo,
        data: {
          id: enquiry.id,
          refNo: enquiry.refNo,
          productName: enquiry.productName,
          quantity: enquiry.quantity,
          createdAt: enquiry.createdAt,
        },
        message:
          "Enquiry recorded successfully. Commercial acknowledgement dispatched.",
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process enquiry" },
      { status: 500 }
    );
  }
}

