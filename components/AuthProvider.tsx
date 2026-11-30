"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase";
import type { UserProfile } from "@/types";

interface AuthContextValue {
  supabase: SupabaseClient | null;
  session: Session | null;
  user: UserProfile | null;
  authLoading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function profileFromSession(session: Session): UserProfile {
  const authUser = session.user;
  const meta = authUser.user_metadata || {};
  return {
    id: authUser.id,
    email: authUser.email,
    phone: authUser.phone || undefined,
    name:
      meta.full_name ||
      meta.name ||
      authUser.email?.split("@")[0] ||
      "",
    avatar_url: meta.avatar_url || meta.picture || "",
    role: "patient",
    explanation_count: 0,
    created_at: authUser.created_at,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const pendingPhoneSyncedRef = useRef(false);
  const mountedRef = useRef(true);

  const syncPendingPhone = useCallback(async () => {
    if (pendingPhoneSyncedRef.current || typeof window === "undefined") return;
    const pendingPhone = localStorage.getItem("pendingPhone");
    if (!pendingPhone) return;

    pendingPhoneSyncedRef.current = true;
    try {
      const res = await fetch("/api/user/save-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: pendingPhone }),
      });
      if (res.ok) {
        localStorage.removeItem("pendingPhone");
      }
    } catch {
      pendingPhoneSyncedRef.current = false;
    }
  }, []);

  const syncProfile = useCallback(async (activeSession: Session | null) => {
    if (!activeSession?.user) {
      if (mountedRef.current) setUser(null);
      return;
    }

    // Seed immediately from the session so UI stays signed in across navigation/reloads.
    if (mountedRef.current) {
      setUser((prev) =>
        prev?.id === activeSession.user.id
          ? {
              ...prev,
              email: activeSession.user.email || prev.email,
              avatar_url:
                prev.avatar_url ||
                activeSession.user.user_metadata?.avatar_url ||
                activeSession.user.user_metadata?.picture ||
                "",
            }
          : profileFromSession(activeSession)
      );
    }

    try {
      const res = await fetch("/api/user/profile", { cache: "no-store" });
      if (!res.ok || !mountedRef.current) return;
      const data = await res.json();
      if (data?.user && mountedRef.current) {
        setUser(data.user);
      }
    } catch {
      // Keep the fallback session profile; never log out on transient fetch errors.
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!supabase) return;
    const {
      data: { session: currentSession },
    } = await supabase.auth.getSession();
    if (!mountedRef.current) return;
    setSession(currentSession);
    await syncProfile(currentSession);
  }, [supabase, syncProfile]);

  useEffect(() => {
    mountedRef.current = true;

    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    const bootstrap = async () => {
      try {
        if (typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          if (urlParams.get("dev_auth") === "1" || urlParams.get("test_user") === "1") {
            const mockUser: UserProfile = {
              id: "test-user-id",
              name: "Test Patient",
              email: "test@example.com",
              role: "patient",
              created_at: new Date().toISOString(),
              explanation_count: 5,
            };
            try {
              localStorage.setItem("dawaisathi_dev_user", JSON.stringify(mockUser));
              document.cookie = "dawaisathi_dev_user=1; path=/; max-age=86400; SameSite=Lax";
            } catch {}
            setUser(mockUser);
            setAuthLoading(false);
            return;
          }

          const devUser = localStorage.getItem("dawaisathi_dev_user");
          if (devUser) {
            try {
              const parsed = JSON.parse(devUser);
              if (parsed?.id) {
                document.cookie = "dawaisathi_dev_user=1; path=/; max-age=86400; SameSite=Lax";
                setUser(parsed);
                setAuthLoading(false);
                return;
              }
            } catch {}
          }
        }

        const {
          data: { session: initialSession },
        } = await supabase.auth.getSession();
        if (!mountedRef.current) return;
        setSession(initialSession);
        if (initialSession) {
          await syncPendingPhone();
          await syncProfile(initialSession);
        } else {
          setUser(null);
        }
      } catch {
        // Ignore transient bootstrap errors
      } finally {
        if (mountedRef.current) setAuthLoading(false);
      }
    };

    bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mountedRef.current) return;

      if (event === "SIGNED_OUT") {
        setSession(null);
        setUser(null);
        setAuthLoading(false);
        return;
      }

      if (nextSession) {
        setSession(nextSession);
        if (event === "SIGNED_IN") {
          await syncPendingPhone();
        }
        await syncProfile(nextSession);
      } else if (event === "INITIAL_SESSION") {
        const hasDevUser = typeof window !== "undefined" && (
          new URLSearchParams(window.location.search).get("dev_auth") === "1" ||
          new URLSearchParams(window.location.search).get("test_user") === "1" ||
          Boolean(localStorage.getItem("dawaisathi_dev_user"))
        );
        if (!hasDevUser) {
          setSession(null);
          setUser(null);
        }
      }

      if (mountedRef.current) {
        setAuthLoading(false);
      }
    });

    return () => {
      mountedRef.current = false;
      subscription.unsubscribe();
    };
  }, [supabase, syncPendingPhone, syncProfile]);

  const signOut = useCallback(async () => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.error("SignOut error:", err);
    } finally {
      setSession(null);
      setUser(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem("pendingPhone");
        localStorage.removeItem("dawaisathi_dev_user");
        document.cookie = "dawaisathi_dev_user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
        if (window.location.pathname !== "/") {
          window.location.href = "/";
        }
      }
    }
  }, [supabase]);

  const value = useMemo<AuthContextValue>(
    () => ({
      supabase,
      session,
      user,
      authLoading,
      refreshProfile,
      signOut,
    }),
    [supabase, session, user, authLoading, refreshProfile, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }
  return ctx;
}
