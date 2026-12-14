import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SiteSettingsSchema } from "@/lib/validations";
import { getSessionUser, requireAuth } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";
import {
  DEFAULT_SITE_SETTINGS,
  buildSiteSettingsFromMap,
} from "@/lib/siteConfig";

export const dynamic = "force-dynamic";

const PRIVATE_SETTING_KEYS = new Set(["notificationEmail", "notification_email"]);

export async function GET(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser(request);
    const isAdmin = Boolean(sessionUser);

    try {
      const dbSettings = await prisma.siteSetting.findMany({
        where: isAdmin ? undefined : { isPublic: true },
      });

      if (dbSettings.length > 0) {
        const settingsMap: Record<string, string> = {};
        for (const s of dbSettings) {
          settingsMap[s.key] = s.value;
        }
        return NextResponse.json({
          success: true,
          data: buildSiteSettingsFromMap(settingsMap, isAdmin),
        });
      }
    } catch {
      // Fallback gracefully when DB offline
    }

    const fallback = { ...DEFAULT_SITE_SETTINGS };
    if (!isAdmin) {
      delete fallback.notificationEmail;
    }

    return NextResponse.json({ success: true, data: fallback });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch settings";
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

  if (user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      {
        success: false,
        error: "Access denied. Only Super Admin can modify system settings.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const validated = SiteSettingsSchema.safeParse(body);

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
    const entries = Object.entries(data)
      .filter(([, v]) => v !== undefined)
      .map(([key, value]) => ({
        key,
        value:
          key === "showLeadership"
            ? String(value === true || value === "true")
            : String(value ?? ""),
        isPublic: !PRIVATE_SETTING_KEYS.has(key),
      }));

    try {
      await prisma.$transaction(
        entries.map((entry) =>
          prisma.siteSetting.upsert({
            where: { key: entry.key },
            update: { value: entry.value, isPublic: entry.isPublic },
            create: {
              key: entry.key,
              value: entry.value,
              isPublic: entry.isPublic,
            },
          })
        )
      );

      await recordActivityLog({
        userId: user.id,
        action: "UPDATE_SITE_SETTINGS",
        entityType: "SiteSetting",
        ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
        details: {
          updatedKeys: entries.map((e) => e.key),
          updatedBy: user.email,
        },
      });

      const savedRows = await prisma.siteSetting.findMany();
      const map: Record<string, string> = {};
      for (const r of savedRows) {
        map[r.key] = r.value;
      }

      return NextResponse.json({
        success: true,
        message: "Site settings saved to PostgreSQL successfully.",
        data: buildSiteSettingsFromMap(map, true),
      });
    } catch (dbErr: unknown) {
      const msg =
        dbErr instanceof Error ? dbErr.message : "Database error while saving";
      return NextResponse.json(
        { success: false, error: msg },
        { status: 503 }
      );
    }
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to save settings";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
