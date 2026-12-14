import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, ROLE_PERMISSIONS } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request);

  if (!user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized: No active administrative session." },
      { status: 401 }
    );
  }

  const permissions =
    user.permissions && user.permissions.length > 0
      ? user.permissions
      : ROLE_PERMISSIONS[user.role] || [];

  return NextResponse.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      permissions,
    },
  });
}
