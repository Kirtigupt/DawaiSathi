import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  createAdminSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase-server";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith("/") || rawNext.startsWith("//")) {
    return "/";
  }
  return rawNext;
}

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
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  if (url.origin && !url.origin.includes("localhost") && !url.origin.includes("127.0.0.1")) {
    return url.origin;
  }
  return "https://dawai-sathi.vercel.app";
}

function redirectWithNoStore(target: URL): NextResponse {
  const res = NextResponse.redirect(target);
  res.headers.set("Cache-Control", "no-store, max-age=0");
  return res;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const origin = getRequestOrigin(request);
  const oauthError =
    searchParams.get("error_description") || searchParams.get("error");

  const redirectTo = new URL(nextPath, origin);

  if (oauthError) {
    redirectTo.searchParams.set("auth_error", oauthError);
    return redirectWithNoStore(redirectTo);
  }

  if (!code) {
    redirectTo.searchParams.set(
      "auth_error",
      "Authentication did not return an authorization code. Please try again."
    );
    return redirectWithNoStore(redirectTo);
  }

  if (!isSupabaseConfigured()) {
    redirectTo.searchParams.set(
      "auth_error",
      "Supabase authentication is not configured."
    );
    return redirectWithNoStore(redirectTo);
  }

  const response = redirectWithNoStore(redirectTo);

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
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const errUrl = new URL(nextPath, origin);
      errUrl.searchParams.set("auth_error", error.message);
      return redirectWithNoStore(errUrl);
    }

    // Idempotently ensure both public.users and public.profiles exist without
    // creating duplicates or overwriting existing role/pharmacist metadata.
    const authUser = data?.user;
    if (authUser) {
      const supabaseAdmin = createAdminSupabaseClient();
      if (supabaseAdmin) {
        try {
          const fullName =
            authUser.user_metadata?.full_name ||
            authUser.user_metadata?.name ||
            null;

          const [, { data: existingProfile }] = await Promise.all([
            supabaseAdmin
              .from("users")
              .upsert({ id: authUser.id }, { onConflict: "id", ignoreDuplicates: true }),
            supabaseAdmin
              .from("profiles")
              .select("id, full_name")
              .eq("id", authUser.id)
              .maybeSingle(),
          ]);

          if (!existingProfile) {
            await supabaseAdmin.from("profiles").insert({
              id: authUser.id,
              role: "patient",
              full_name: fullName,
              phone: authUser.phone || null,
              languages: [],
              is_available: false,
            });
          } else if (!existingProfile.full_name && fullName) {
            await supabaseAdmin
              .from("profiles")
              .update({ full_name: fullName })
              .eq("id", authUser.id);
          }
        } catch (syncErr) {
          console.error("OAuth profile sync error:", syncErr);
        }
      }
    }

    return response;
  } catch (err) {
    console.error("OAuth callback unexpected error:", err);
    const errUrl = new URL(nextPath, origin);
    errUrl.searchParams.set(
      "auth_error",
      "Could not complete Google sign-in. Please try again."
    );
    return redirectWithNoStore(errUrl);
  }
}
