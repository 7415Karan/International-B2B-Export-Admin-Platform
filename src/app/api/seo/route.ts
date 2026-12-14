import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";
import {
  getPublicSeoConfig,
  SEO_GLOBAL_SETTING_KEY,
  SEO_PAGES_SETTING_KEY,
} from "@/lib/seoServer";
import {
  mergeSeoPagesWithDefaults,
  parseSeoGlobalConfig,
} from "@/lib/seoConfig";

export const dynamic = "force-dynamic";

const SeoPageItemSchema = z.object({
  id: z.string().min(1).max(60),
  pageName: z.string().min(1).max(120),
  path: z.string().min(1).max(200),
  title: z
    .string()
    .trim()
    .min(5, "Browser title must be at least 5 characters")
    .max(180, "Browser title is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Meta description must be at least 10 characters")
    .max(400, "Meta description is too long"),
  keywords: z.string().max(1000).default(""),
  canonicalUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => !val || val.startsWith("https://") || val.startsWith("http://"),
      "Canonical URL must start with https:// or http://"
    )
    .default(""),
});

const SeoGlobalSchema = z.object({
  siteUrl: z
    .string()
    .trim()
    .url("Primary site URL must be a valid URL (e.g. https://www.mohanlalexim.com)")
    .default("https://www.mohanlalexim.com"),
  googleSiteVerification: z.string().trim().max(150).default(""),
  gaMeasurementId: z
    .string()
    .trim()
    .max(40)
    .refine(
      (val) => !val || /^G-[A-Z0-9]{4,20}$/i.test(val),
      "GA4 Measurement ID must look like G-XXXXXXXXXX"
    )
    .default(""),
});

const SeoUpdatePayloadSchema = z.object({
  pages: z.array(SeoPageItemSchema).min(1),
  global: SeoGlobalSchema.optional(),
});

export async function GET() {
  try {
    const config = await getPublicSeoConfig();
    return NextResponse.json({
      success: true,
      data: config,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch SEO settings";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request);
  if (auth instanceof NextResponse) return auth;
  const { user } = auth;

  if (user.role !== "SUPER_ADMIN" && user.role !== "EXPORT_SALES_MANAGER") {
    return NextResponse.json(
      {
        success: false,
        error: "Access denied. Insufficient permissions to modify SEO settings.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const validated = SeoUpdatePayloadSchema.safeParse(body);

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

    const normalizedPages = mergeSeoPagesWithDefaults(
      JSON.stringify(validated.data.pages)
    );
    const normalizedGlobal = parseSeoGlobalConfig(
      JSON.stringify(validated.data.global ?? {})
    );

    try {
      await prisma.$transaction([
        prisma.siteSetting.upsert({
          where: { key: SEO_PAGES_SETTING_KEY },
          update: {
            value: JSON.stringify(normalizedPages),
            isPublic: true,
            description: "Per-route SEO titles, meta descriptions, keywords, and canonical URLs",
          },
          create: {
            key: SEO_PAGES_SETTING_KEY,
            value: JSON.stringify(normalizedPages),
            isPublic: true,
            description: "Per-route SEO titles, meta descriptions, keywords, and canonical URLs",
          },
        }),
        prisma.siteSetting.upsert({
          where: { key: SEO_GLOBAL_SETTING_KEY },
          update: {
            value: JSON.stringify(normalizedGlobal),
            isPublic: true,
            description: "Global site URL, Search Console verification code, and GA4 measurement ID",
          },
          create: {
            key: SEO_GLOBAL_SETTING_KEY,
            value: JSON.stringify(normalizedGlobal),
            isPublic: true,
            description: "Global site URL, Search Console verification code, and GA4 measurement ID",
          },
        }),
      ]);

      await recordActivityLog({
        userId: user.id,
        action: "UPDATE_SEO_SETTINGS",
        entityType: "SiteSetting",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        details: {
          pagePaths: normalizedPages.map((p) => p.path),
          hasGa4: Boolean(normalizedGlobal.gaMeasurementId),
          hasGscVerification: Boolean(normalizedGlobal.googleSiteVerification),
          updatedBy: user.email,
        },
      });

      revalidatePath("/", "layout");
      for (const p of normalizedPages) {
        revalidatePath(p.path);
      }

      return NextResponse.json({
        success: true,
        data: {
          pages: normalizedPages,
          global: normalizedGlobal,
        },
      });
    } catch (dbErr) {
      console.error("Database save error for SEO settings:", dbErr);
      return NextResponse.json(
        {
          success: false,
          error: "Database unreachable. Ensure PostgreSQL is running and connected.",
        },
        { status: 503 }
      );
    }
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to save SEO settings";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
