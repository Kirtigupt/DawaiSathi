import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Never intercept static assets, Next.js internal chunks, or files with extensions
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // 2. If OAuth returns with an authorization code to root or another page instead of /auth/callback,
  // forward it directly to /auth/callback so code exchange happens cleanly.
  if (searchParams.has("code") && !pathname.startsWith("/auth/callback")) {
    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
    const origin =
      process.env.NODE_ENV === "production" && forwardedHost
        ? `${forwardedProto}://${forwardedHost}`
        : request.nextUrl.origin;
    const callbackUrl = new URL("/auth/callback", origin);
    searchParams.forEach((val, key) => {
      callbackUrl.searchParams.set(key, val);
    });
    return NextResponse.redirect(callbackUrl);
  }

  // 3. Never intercept the OAuth PKCE callback route; it owns code exchange & session cookies.
  if (pathname.startsWith("/auth/callback")) {
    return NextResponse.next();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  let user = null;
  try {
    // Refresh expired Supabase auth tokens once per request and forward cookies.
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    // Do not block navigation or log users out on transient auth-network errors.
  }

  // Protect internal authenticated routes from direct unauthenticated browser access
  const isProtectedPath =
    pathname.startsWith("/history") || pathname.startsWith("/pharmacist");

  if (isProtectedPath && !user) {
    const redirectUrl = new URL("/", request.url);
    redirectUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js|woff|woff2|map)$).*)",
  ],
};

