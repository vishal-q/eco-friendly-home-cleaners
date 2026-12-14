import { NextResponse, type NextRequest } from "next/server";

const allowed = (process.env.CORS_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const COOKIE = process.env.SESSION_COOKIE_NAME ?? "eco_session";

/**
 * Prefixes that need a session. The middleware only checks that the cookie
 * exists; the layout and every API handler re-check the session against the
 * database, because a cookie can be stale or forged.
 */
const PROTECTED = ["/account", "/admin", "/support-desk", "/content-studio", "/qa"];

function needsSession(pathname: string) {
  // The admin sign-in page itself must stay reachable without a cookie.
  if (pathname === "/admin/login") return false;
  return PROTECTED.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const origin = request.headers.get("origin");
  const isAllowed = origin !== null && allowed.includes(origin);
  const isApi = pathname.startsWith("/api");

  if (isApi && request.method === "OPTIONS") {
    const preflight = new NextResponse(null, { status: 204 });
    if (isAllowed) {
      preflight.headers.set("access-control-allow-origin", origin);
      preflight.headers.set("access-control-allow-credentials", "true");
      preflight.headers.set(
        "access-control-allow-methods",
        "GET,POST,PATCH,DELETE,OPTIONS",
      );
      preflight.headers.set(
        "access-control-allow-headers",
        "content-type, authorization, x-request-id",
      );
      preflight.headers.set("access-control-max-age", "600");
    }
    return preflight;
  }

  if (needsSession(pathname) && !request.cookies.get(COOKIE)?.value) {
    const url = request.nextUrl.clone();
    url.pathname = "/sign-in";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();

  if (isApi && isAllowed) {
    response.headers.set("access-control-allow-origin", origin);
    response.headers.set("access-control-allow-credentials", "true");
    response.headers.append("vary", "Origin");
  }

  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  response.headers.set("x-frame-options", "DENY");

  return response;
}

export const config = {
  matcher: [
    "/api/:path*",
    "/account/:path*",
    "/admin/:path*",
    "/support-desk/:path*",
    "/content-studio/:path*",
    "/qa/:path*",
  ],
};
