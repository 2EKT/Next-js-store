import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  CART_SESSION_COOKIE,
  verifyAdminToken,
} from "@/lib/security/auth";

function applySecurityHeaders(response: NextResponse, isAdminRoute: boolean): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  response.headers.set("X-XSS-Protection", "0");

  // Replaces legacy Laravel clrearCache middleware on Admin routes
  if (isAdminRoute) {
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, max-age=0, must-revalidate"
    );
    response.headers.set("Pragma", "no-cache");
    response.headers.set("Expires", "0");
  }

  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminLoginPage = pathname === "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin");
  const isAdminLoginApi = pathname === "/api/admin/auth/login";
  const isAdminArea = isAdminPage || isAdminApi;

  // 1. Admin authentication & RBAC check
  if (isAdminArea) {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const session = token ? await verifyAdminToken(token) : null;

    if (isAdminLoginPage) {
      if (session) {
        const res = NextResponse.redirect(new URL("/admin/dashboard", request.url));
        return applySecurityHeaders(res, true);
      }
      return applySecurityHeaders(NextResponse.next(), true);
    }

    if (!isAdminLoginApi && !session) {
      if (isAdminApi) {
        return applySecurityHeaders(
          NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
          true
        );
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return applySecurityHeaders(NextResponse.redirect(loginUrl), true);
    }

    return applySecurityHeaders(NextResponse.next(), true);
  }

  // 2. Storefront anonymous cart session cookie (replaces legacy SessionId middleware)
  const response = NextResponse.next();
  const existingCartSession = request.cookies.get(CART_SESSION_COOKIE)?.value;

  if (!existingCartSession || !/^[a-zA-Z0-9-]{8,128}$/.test(existingCartSession)) {
    response.cookies.set(CART_SESSION_COOKIE, crypto.randomUUID(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }

  return applySecurityHeaders(response, false);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|uploads/).*)",
  ],
};
