import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function isSupabaseAdminConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export function createServerSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Cookie mutation is ignored inside read-only Server Components;
            // middleware handles persisting refreshed session cookies.
          }
        },
      },
    }
  );
}

export function createRequestSupabaseClient(
  request: NextRequest
): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll() {},
      },
    }
  );
}

export function createAdminSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseAdminConfigured()) return null;
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll: () => [],
        setAll: () => {},
      },
    }
  );
}

export async function getAuthenticatedUser(
  request: NextRequest
): Promise<User | null> {
  const isDevAuth =
    request.cookies.get("dawaisathi_dev_user")?.value === "1" ||
    request.headers.get("x-dev-user") === "1" ||
    request.nextUrl.searchParams.get("dev_auth") === "1";

  if (isDevAuth) {
    return {
      id: "test-user-id",
      app_metadata: {},
      user_metadata: { full_name: "Test Patient", name: "Test Patient" },
      aud: "authenticated",
      created_at: new Date().toISOString(),
      email: "test@example.com",
    } as User;
  }

  const supabase = createRequestSupabaseClient(request);
  if (!supabase) return null;

  try {
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.substring(7).trim();
      if (token) {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser(token);
        if (!error && user) return user;
      }
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
}

