/**
 * ==============================================================================
 * MOHANLAL & SONS EXIM PRIVATE LIMITED - EDGE ROUTE & LOCALE MIDDLEWARE
 * 1. Enforces authentication & session verification for /admin/* and /api/admin/*.
 * 2. Handles 10-language locale-aware routing (/ar/*, /hi/*, etc.) & NEXT_LOCALE
 *    persistence for public B2B export pages.
 * Runs on Next.js Edge Runtime.
 * ==============================================================================
 */

import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/session";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  LOCALE_HEADER_NAME,
  extractLocaleFromPathname,
  isSupportedLocale,
  type AppLocale,
} from "@/i18n/config";

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // ----------------------------------------------------------------------------
  // A. ADMIN ROUTE & ADMIN API SECURITY GUARD (Phase 5)
  // ----------------------------------------------------------------------------
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const token = request.cookies.get("admin_session")?.value;
    const sessionUser = token ? await verifySessionToken(token) : null;
    const isAuthenticated = !!sessionUser;

    if (pathname === "/admin/login") {
      if (isAuthenticated) {
        const callbackUrl = request.nextUrl.searchParams.get("callbackUrl");
        const target =
          callbackUrl && callbackUrl.startsWith("/admin")
            ? callbackUrl
            : "/admin/dashboard";
        return NextResponse.redirect(new URL(target, request.url));
      }
      return NextResponse.next();
    }

    if (pathname.startsWith("/admin")) {
      if (!isAuthenticated) {
        const loginUrl = new URL("/admin/login", request.url);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
      }
      return NextResponse.next();
    }

    if (pathname.startsWith("/api/admin")) {
      if (!isAuthenticated) {
        return NextResponse.json(
          {
            success: false,
            error: "Unauthorized: Active administrative session required.",
          },
          { status: 401 }
        );
      }
      return NextResponse.next();
    }
  }

  // ----------------------------------------------------------------------------
  // B. PUBLIC LOCALE-AWARE ROUTING & COOKIE PERSISTENCE (Phase 7)
  // ----------------------------------------------------------------------------
  const { locale: urlLocale, pathnameWithoutLocale } =
    extractLocaleFromPathname(pathname);

  // Skip locale rewriting on design-system or api routes
  if (
    pathnameWithoutLocale.startsWith("/api") ||
    pathnameWithoutLocale.startsWith("/admin")
  ) {
    return NextResponse.next();
  }

  // Case 1: Explicit locale prefix in URL (e.g. /ar/products, /hi/about, /en/products)
  if (urlLocale) {
    // Canonicalize /en/... back to clean unprefixed root URL
    if (urlLocale === DEFAULT_LOCALE) {
      const cleanUrl = new URL(`${pathnameWithoutLocale}${search}`, request.url);
      const res = NextResponse.redirect(cleanUrl);
      res.cookies.set(LOCALE_COOKIE_NAME, DEFAULT_LOCALE, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
      return res;
    }

    // Rewrite /ar/products -> /products while preserving /ar/products in browser URL
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(LOCALE_HEADER_NAME, urlLocale);

    const rewriteUrl = new URL(
      `${pathnameWithoutLocale}${search}`,
      request.url
    );
    const response = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });

    response.cookies.set(LOCALE_COOKIE_NAME, urlLocale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });

    return response;
  }

  // Case 2: Unprefixed public route (preserve ?lang= or NEXT_LOCALE cookie)
  const queryLang = request.nextUrl.searchParams.get("lang");
  const cookieLang = request.cookies.get(LOCALE_COOKIE_NAME)?.value;

  let resolvedLocale: AppLocale = DEFAULT_LOCALE;
  if (isSupportedLocale(queryLang)) {
    resolvedLocale = queryLang;
  } else if (isSupportedLocale(cookieLang)) {
    resolvedLocale = cookieLang;
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER_NAME, resolvedLocale);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  if (isSupportedLocale(queryLang)) {
    response.cookies.set(LOCALE_COOKIE_NAME, resolvedLocale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api(?!/admin)|_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
