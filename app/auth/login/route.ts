import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase-server";

function getRequestOrigin(request: NextRequest): string {
  const url = new URL(request.url);
  if (process.env.NODE_ENV === "development") {
    return url.origin;
  }
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  if (url.origin && url.origin !== "null") {
    return url.origin;
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  return "https://dawai-sathi.vercel.app";
}

function redirectWithError(origin: string, message: string): NextResponse {
  const errUrl = new URL("/", origin);
  errUrl.searchParams.set("auth_error", message);
  const res = NextResponse.redirect(errUrl);
  res.headers.set("Cache-Control", "no-store, max-age=0");
  return res;
}

export async function GET(request: NextRequest) {
  const origin = getRequestOrigin(request);

  if (!isSupabaseConfigured()) {
    return redirectWithError(origin, "Supabase authentication is not configured.");
  }

  const pendingCookies: Array<{
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }> = [];

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach((c) => pendingCookies.push(c));
          },
        },
      }
    );

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback`,
        queryParams: {
          prompt: "select_account",
        },
      },
    });

    if (error || !data?.url) {
      return redirectWithError(
        origin,
        error?.message || "Could not obtain Google sign-in URL. Please try again."
      );
    }

    const response = NextResponse.redirect(data.url);
    response.headers.set("Cache-Control", "no-store, max-age=0");
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });
    return response;
  } catch (err) {
    console.error("OAuth login initiation error:", err);
    return redirectWithError(
      origin,
      "Could not start Google sign-in. Please try again."
    );
  }
}
