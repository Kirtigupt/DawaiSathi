import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Single stable browser client instance — created once per browser page lifecycle.
// We do NOT pass a custom auth.storageKey or deprecated isSingleton option so that
// @supabase/ssr uses the default `sb-<project-ref>-auth-token` cookie name on both
// browser and server (callback route / middleware), preserving the PKCE code verifier.
let browserClient: SupabaseClient | null = null;

export function getAuthCallbackUrl(): string {
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/auth/callback`;
  }
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
      : "https://dawai-sathi.vercel.app");
  return `${siteUrl.replace(/\/$/, "")}/auth/callback`;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function createClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;

  // On the server (SSR/RSC), never return a cached browser client.
  // The server-side Supabase client is in lib/supabase-server.ts.
  if (typeof window === "undefined") return null;

  // Return the existing stable instance if available.
  if (browserClient) return browserClient;

  browserClient = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  return browserClient;
}
