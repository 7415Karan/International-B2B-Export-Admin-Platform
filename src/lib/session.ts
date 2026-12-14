/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - EDGE-SAFE SESSION & RBAC SYSTEM
 * Pure Web Crypto HMAC-SHA256 session token generation and verification.
 * 100% compatible with Next.js Edge Runtime (middleware) and Node.js.
 * Zero external dependencies.
 * ==============================================================================
 */

const SESSION_SECRET =
  process.env.NEXTAUTH_SECRET ||
  "mohanlal-exim-secure-session-secret-key-international-2026-b2b";
export const SESSION_COOKIE_NAME = "admin_session";
export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
  permissions?: string[];
  iat?: number;
  exp?: number;
  jti?: string;
}

/**
 * Convert ArrayBuffer to URL-safe Base64 string
 */
function bufferToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Convert URL-safe Base64 string to Uint8Array
 */
function base64UrlToBytes(base64url: string): Uint8Array {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(base64 + padding);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Helper to obtain CryptoKey for Web Crypto HMAC-SHA256
 */
async function getCryptoKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/**
 * Generate a cryptographically signed HMAC-SHA256 session token
 */
export async function createSessionToken(
  user: Omit<SessionUser, "exp" | "iat" | "jti">
): Promise<string> {
  const now = Date.now();
  const payload: SessionUser = {
    ...user,
    iat: now,
    exp: now + SESSION_DURATION_MS,
    jti: Math.random().toString(36).substring(2) + Date.now().toString(36),
  };

  const encoder = new TextEncoder();
  const dataJson = JSON.stringify(payload);
  const dataBase64Url = btoa(unescape(encodeURIComponent(dataJson)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const key = await getCryptoKey(SESSION_SECRET);
  const sigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(dataBase64Url)
  );
  const sigBase64Url = bufferToBase64Url(sigBuffer);

  return `${dataBase64Url}.${sigBase64Url}`;
}

/**
 * Verify and decode an HMAC-SHA256 session token.
 * Returns null if token is tampered, malformed, or expired.
 */
export async function verifySessionToken(
  token: string
): Promise<SessionUser | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [dataBase64Url, sigBase64Url] = parts;
    if (!dataBase64Url || !sigBase64Url) return null;

    const encoder = new TextEncoder();
    const key = await getCryptoKey(SESSION_SECRET);
    const sigBytes = base64UrlToBytes(sigBase64Url);

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes as unknown as BufferSource,
      encoder.encode(dataBase64Url)
    );

    if (!isValid) return null;

    const jsonString = decodeURIComponent(
      escape(atob(dataBase64Url.replace(/-/g, "+").replace(/_/g, "/")))
    );
    const payload = JSON.parse(jsonString) as SessionUser;

    // Check expiration
    if (payload.exp && Date.now() > payload.exp) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

/**
 * Role-Based Access Control matrix
 */
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  SUPER_ADMIN: ["*"],
  EXPORT_SALES_MANAGER: [
    "products:read",
    "products:write",
    "categories:read",
    "enquiries:read",
    "enquiries:write",
    "certificates:read",
    "translations:read",
    "banners:read",
    "audit:read",
  ],
  DOCUMENTATION_OFFICER: [
    "products:read",
    "certificates:read",
    "certificates:write",
    "enquiries:read",
    "enquiries:write",
  ],
  QUALITY_LEAD: [
    "products:read",
    "products:write",
    "certificates:read",
    "certificates:write",
  ],
};

/**
 * Check if a given role possesses the required permission
 */
export function hasPermission(
  roleName: string,
  requiredPermission: string
): boolean {
  const permissions = ROLE_PERMISSIONS[roleName] || [];
  if (permissions.includes("*")) return true;
  return permissions.includes(requiredPermission);
}

/**
 * Cookie options helper for secure authentication cookies
 */
export function getSessionCookieOptions() {
  return {
    name: SESSION_COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
    path: "/",
  };
}
