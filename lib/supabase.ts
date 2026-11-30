import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Single stable browser client instance — created once per browser page lifecycle.
// We do NOT use isSingleton from @supabase/ssr because it is deprecated in v0.9+
// and can return a stale cached instance that no longer has the PKCE code verifier
// stored, causing "PKCE code verifier not found in storage" on the OAuth callback.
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
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      // Do NOT pass isSingleton — it is deprecated in @supabase/ssr v0.9+ and
      // causes the library to return a stale module-level instance that loses
      // the PKCE verifier written to localStorage, breaking Google OAuth PKCE.
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        // pkce is the default flow; explicit here for clarity and correctness.
        flowType: "pkce",
        storageKey: "dawaisathi-auth",
      },
    }
  );

  return browserClient;
}
