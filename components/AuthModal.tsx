"use client";

import { useState, useEffect, useRef } from "react";
import { getAuthCallbackUrl, isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";

interface AuthModalProps {
  onClose: () => void;
  onSuccess?: () => void;
  initialError?: string;
  title?: string;
  subtitle?: string;
  badge?: string;
  showFeaturesList?: boolean;
  showGuestOption?: boolean;
  onContinueAsGuest?: () => void;
  canDismiss?: boolean;
}

export default function AuthModal({
  onClose,
  initialError = "",
  title = "Sign in to DawaiSathi",
  subtitle = "Sync your medicine history & pharmacist chats",
  badge,
  showFeaturesList = false,
  showGuestOption = false,
  onContinueAsGuest,
  canDismiss = true,
}: AuthModalProps) {
  const { supabase } = useAuth();
  const supabaseReady = isSupabaseConfigured();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setError(initialError);
  }, [initialError]);

  // Clear stuck loading state if browser restores page from bfcache or returns to tab
  useEffect(() => {
    const resetLoading = () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setLoading(false);
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        resetLoading();
      }
    };
    window.addEventListener("pageshow", resetLoading);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("pageshow", resetLoading);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const cleanDigits = phone.replace(/\D/g, "");
  const phoneInvalid = cleanDigits.length > 0 && cleanDigits.length !== 10;

  const handleGoogleSignIn = async () => {
    if (!supabase) {
      setError(
        "Google Sign-In is not configured in this environment. You can continue using all medicine features as a guest."
      );
      return;
    }
    if (phoneInvalid) {
      setError("Please enter a valid 10-digit mobile number or leave it blank.");
      return;
    }

    setError("");
    setLoading(true);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setLoading(false);
      setError(
        "Redirect to Google took too long or was blocked. Please check your network and try again."
      );
    }, 12000);

    try {
      if (cleanDigits.length === 10) {
        localStorage.setItem("pendingPhone", "+91" + cleanDigits);
      } else {
        localStorage.removeItem("pendingPhone");
      }

      const { data, error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: getAuthCallbackUrl(),
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (oauthErr) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setError(oauthErr.message);
        setLoading(false);
        return;
      }

      if (!data?.url) {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setError("Could not obtain Google sign-in URL. Please try again.");
        setLoading(false);
      }
    } catch {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setError("Could not start Google sign-in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={() => {
        if (canDismiss) onClose();
      }}
    >
      <div
        className="bg-surface border border-border rounded-2xl w-full max-w-sm p-6 animate-slide-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            {badge && (
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-accent/15 border border-accent/30 text-accent text-[11px] font-medium mb-1.5">
                {badge}
              </span>
            )}
            <h2 className="text-text-primary font-semibold text-lg leading-snug">
              {title}
            </h2>
            <p className="text-text-secondary text-xs sm:text-sm mt-1 leading-relaxed">
              {subtitle}
            </p>
          </div>
          {canDismiss && (
            <button
              onClick={onClose}
              aria-label="Close sign in dialog"
              className="text-muted hover:text-text-primary transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-2 shrink-0 ml-2"
            >
              ✕
            </button>
          )}
        </div>

        {showFeaturesList && (
          <div className="bg-surface-2/60 border border-border/70 rounded-xl p-3 mb-4 space-y-1.5 text-xs text-text-secondary">
            <div className="flex items-center gap-2 text-text-primary font-medium">
              <span className="text-accent">✨</span> Unlimited AI medicine explanations
            </div>
            <div className="flex items-center gap-2">
              <span className="text-accent">📷</span> Prescription &amp; packaging photo scanner
            </div>
            <div className="flex items-center gap-2">
              <span className="text-accent">📜</span> Synced search history on all devices
            </div>
            <div className="flex items-center gap-2">
              <span className="text-accent">👨‍⚕️</span> Free verified pharmacist callbacks
            </div>
          </div>
        )}

        <div className="mb-4">
          <label className="block text-text-secondary text-xs font-medium mb-1.5">
            Mobile number <span className="text-muted">(optional — for pharmacist callbacks)</span>
          </label>
          <div className="flex items-center gap-2 bg-surface-2 border border-border rounded-xl px-3 py-2.5 focus-within:border-accent/50 transition-colors">
            <span className="text-text-secondary text-sm select-none">+91</span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="9876543210"
              value={phone}
              onChange={(e) => {
                setError("");
                setPhone(e.target.value.replace(/\D/g, ""));
              }}
              className="flex-1 bg-transparent text-text-primary text-base sm:text-sm outline-none placeholder:text-muted/60"
            />
          </div>
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={loading || phoneInvalid}
          className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 font-semibold py-3 rounded-xl hover:bg-gray-100 transition-all disabled:opacity-45 disabled:cursor-not-allowed shadow-sm active:scale-[0.99]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          {loading ? "Redirecting to Google…" : "Continue with Google"}
        </button>

        {showGuestOption && onContinueAsGuest && (
          <>
            <div className="flex items-center gap-3 my-3">
              <div className="flex-1 h-px bg-border/70" />
              <span className="text-[11px] font-medium text-text-secondary uppercase tracking-wider select-none">
                or
              </span>
              <div className="flex-1 h-px bg-border/70" />
            </div>

            <button
              type="button"
              onClick={onContinueAsGuest}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-accent/40 bg-accent/10 hover:bg-accent/20 text-accent font-semibold text-sm transition-all shadow-sm active:scale-[0.99]"
            >
              <span>Continue as Guest</span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/30">
                2 Free Searches
              </span>
            </button>
          </>
        )}

        {canDismiss && (
          <button
            type="button"
            onClick={onClose}
            className="w-full text-center py-2 text-xs text-text-secondary hover:text-text-primary transition-colors mt-1"
          >
            Continue viewing current result
          </button>
        )}

        {!supabaseReady && !error && (
          <p className="text-amber-300/80 text-xs text-center mt-3 bg-amber-400/10 border border-amber-400/20 rounded-xl px-3 py-2">
            Guest mode active — medicine explanations &amp; local history work without signing in.
          </p>
        )}

        {error && (
          <p className="text-danger text-xs text-center mt-3 bg-danger/10 border border-danger/20 rounded-xl px-3 py-2">
            {error}
          </p>
        )}

        <p className="text-muted text-xs text-center mt-4">
          By continuing, you agree to our{" "}
          <a href="/terms" className="underline hover:text-text-secondary">
            terms of service
          </a>
        </p>
      </div>
    </div>
  );
}
