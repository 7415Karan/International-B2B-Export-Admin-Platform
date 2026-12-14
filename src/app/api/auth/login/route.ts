import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AdminLoginSchema } from "@/lib/validations";
import {
  verifyPassword,
  createSessionToken,
  ROLE_PERMISSIONS,
  getSessionCookieOptions,
} from "@/lib/auth";
import {
  checkRateLimit,
  recordFailedAttempt,
  resetRateLimit,
} from "@/lib/rateLimit";
import { recordActivityLog } from "@/lib/activityLog";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "127.0.0.1";

  try {
    const body = await request.json();
    const validated = AdminLoginSchema.safeParse(body);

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

    const { email, password } = validated.data;
    const rateLimitKey = `login:${ip}:${email.toLowerCase()}`;

    // 1. Rate Limiting Check (Maximum 5 attempts per 15 minutes)
    const rateStatus = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      await recordActivityLog({
        action: "LOGIN_RATE_LIMITED",
        entityType: "AdminUser",
        details: {
          email,
          ip,
          retryAfterSeconds: rateStatus.retryAfterSeconds,
        },
        ipAddress: ip,
      });

      return NextResponse.json(
        {
          success: false,
          error: `Too many failed login attempts. For security reasons, this login has been locked for ${Math.ceil(
            rateStatus.retryAfterSeconds / 60
          )} minutes.`,
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateStatus.retryAfterSeconds),
            "X-RateLimit-Remaining": "0",
          },
        }
      );
    }

    let authenticatedUser: {
      id: string;
      email: string;
      name: string;
      role: string;
      permissions: string[];
    } | null = null;

    let dbLookupSucceeded = false;

    // 2. Query administrative user from PostgreSQL
    try {
      const user = await prisma.adminUser.findUnique({
        where: { email },
        include: { role: true },
      });

      if (user) {
        dbLookupSucceeded = true;
        if (!user.isActive) {
          recordFailedAttempt(rateLimitKey);
          await recordActivityLog({
            userId: user.id,
            action: "LOGIN_FAILED",
            entityType: "AdminUser",
            entityId: user.id,
            details: { reason: "Account is deactivated", email, ip },
            ipAddress: ip,
          });

          return NextResponse.json(
            {
              success: false,
              error:
                "This administrative account has been deactivated. Please contact the Super Administrator.",
            },
            { status: 403 }
          );
        }

        const isMatch = await verifyPassword(password, user.passwordHash);
        if (isMatch) {
          const permissions =
            (user.role.permissions as string[]) ||
            ROLE_PERMISSIONS[user.role.name] ||
            [];

          authenticatedUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role.name,
            permissions,
          };

          // Update lastLoginAt
          await prisma.adminUser.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
          });
        }
      }
    } catch (dbError) {
      // In offline mode / pre-migration dev mode
      console.warn("Database lookup unavailable, evaluating environment fallback.");
    }

    // 3. Fallback credentials for bootstrap initial dev setup if DB unpopulated (non-production only)
    if (
      !authenticatedUser &&
      !dbLookupSucceeded &&
      process.env.NODE_ENV !== "production"
    ) {
      const configuredEmail =
        process.env.INITIAL_ADMIN_EMAIL || "admin@mohanlalexim.com";
      const configuredPassword =
        process.env.INITIAL_ADMIN_PASSWORD || "admin123";

      if (
        email.toLowerCase() === configuredEmail.toLowerCase() &&
        password === configuredPassword
      ) {
        authenticatedUser = {
          id: "seeded-super-admin-01",
          email: configuredEmail,
          name: "Super Administrator",
          role: "SUPER_ADMIN",
          permissions: ["*"],
        };
      }
    }

    // 4. Handle authentication failure
    if (!authenticatedUser) {
      const failResult = recordFailedAttempt(rateLimitKey);
      await recordActivityLog({
        action: "LOGIN_FAILED",
        entityType: "AdminUser",
        details: {
          email,
          ip,
          attempts: failResult.totalAttempts,
          remaining: failResult.remaining,
        },
        ipAddress: ip,
      });

      const attemptsWarning =
        failResult.remaining > 0
          ? ` (${failResult.remaining} attempt${
              failResult.remaining === 1 ? "" : "s"
            } remaining before temporary lockout)`
          : " (Account now locked for 15 minutes)";

      return NextResponse.json(
        {
          success: false,
          error: `Invalid administrative email or password.${attemptsWarning}`,
        },
        { status: 401 }
      );
    }

    // 5. Successful login: reset rate limiter & log audit event
    resetRateLimit(rateLimitKey);

    await recordActivityLog({
      userId: authenticatedUser.id,
      action: "LOGIN_SUCCESS",
      entityType: "AdminUser",
      entityId: authenticatedUser.id,
      details: { email: authenticatedUser.email, role: authenticatedUser.role, ip },
      ipAddress: ip,
    });

    // 6. Issue cryptographically signed tamper-proof session token
    const token = await createSessionToken(authenticatedUser);

    const response = NextResponse.json({
      success: true,
      message: "Authentication successful",
      user: {
        id: authenticatedUser.id,
        email: authenticatedUser.email,
        name: authenticatedUser.name,
        role: authenticatedUser.role,
        permissions: authenticatedUser.permissions,
      },
    });

    // 7. Secure HttpOnly, SameSite=Lax cookie
    const cookieOptions = getSessionCookieOptions();
    response.cookies.set({
      ...cookieOptions,
      value: token,
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "An error occurred during authentication",
      },
      { status: 500 }
    );
  }
}
