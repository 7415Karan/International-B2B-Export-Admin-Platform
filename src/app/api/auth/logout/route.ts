import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, getSessionCookieOptions } from "@/lib/auth";
import { recordActivityLog } from "@/lib/activityLog";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser(request);
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";

    if (user) {
      await recordActivityLog({
        userId: user.id,
        action: "LOGOUT",
        entityType: "AdminUser",
        entityId: user.id,
        details: { email: user.email, role: user.role },
        ipAddress: ip,
      });
    }

    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });

    const cookieOptions = getSessionCookieOptions();
    response.cookies.set({
      ...cookieOptions,
      value: "",
      maxAge: 0,
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to log out" },
      { status: 500 }
    );
  }
}
