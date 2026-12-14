/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - AUTHENTICATION & ACCESS CONTROL
 * Production security primitives: bcrypt hashing, Web Crypto HMAC-SHA256 sessions,
 * RBAC permissions engine, and server-side request authorization guards.
 * ==============================================================================
 */

import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  type SessionUser,
  createSessionToken,
  verifySessionToken,
  ROLE_PERMISSIONS,
  hasPermission,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
  getSessionCookieOptions,
} from "./session";

export {
  type SessionUser,
  createSessionToken,
  verifySessionToken,
  ROLE_PERMISSIONS,
  hasPermission,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_MS,
  getSessionCookieOptions,
};

const BCRYPT_SALT_ROUNDS = 10;

// ------------------------------------------------------------------------------
// 1. SECURE PASSWORD HASHING & COMPLEXITY VALIDATION
// ------------------------------------------------------------------------------

/**
 * Hash a plain text password securely using bcrypt with 10 salt rounds
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

/**
 * Verify a plain text password against stored bcrypt hash in constant time
 */
export async function verifyPassword(
  plainText: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(plainText, hashedPassword);
}

/**
 * Validate password strength for administrative accounts
 * Must have at least 8 characters, one number, and one uppercase letter.
 */
export function validatePasswordStrength(password: string): {
  valid: boolean;
  error?: string;
} {
  if (password.length < 8) {
    return {
      valid: false,
      error: "Password must be at least 8 characters long.",
    };
  }
  if (!/[A-Z]/.test(password)) {
    return {
      valid: false,
      error: "Password must contain at least one uppercase letter.",
    };
  }
  if (!/[0-9]/.test(password)) {
    return {
      valid: false,
      error: "Password must contain at least one number.",
    };
  }
  return { valid: true };
}

// ------------------------------------------------------------------------------
// 2. SERVER-SIDE AUTHORIZATION GUARDS & HELPERS
// ------------------------------------------------------------------------------

/**
 * Extract and verify current session user from request or server cookies
 */
export async function getSessionUser(
  request?: NextRequest
): Promise<SessionUser | null> {
  let token: string | undefined;

  if (request) {
    token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  } else {
    try {
      token = cookies().get(SESSION_COOKIE_NAME)?.value;
    } catch {
      // Handled if invoked outside request scope
    }
  }

  if (!token) return null;
  return verifySessionToken(token);
}

/**
 * Enforce authentication and authorization on server operations / route handlers.
 * Returns { user } on success, or a typed NextResponse (401 / 403) on failure.
 */
export async function requireAuth(
  request: NextRequest,
  requiredPermission?: string
): Promise<{ user: SessionUser } | NextResponse> {
  const user = await getSessionUser(request);

  if (!user) {
    return NextResponse.json(
      {
        success: false,
        error: "Authentication required. Please sign in to access this resource.",
      },
      { status: 401 }
    );
  }

  if (requiredPermission && !hasPermission(user.role, requiredPermission)) {
    return NextResponse.json(
      {
        success: false,
        error: `Access denied. Your role (${user.role}) lacks the required '${requiredPermission}' permission.`,
      },
      { status: 403 }
    );
  }

  return { user };
}
