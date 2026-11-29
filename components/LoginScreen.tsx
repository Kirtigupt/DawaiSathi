"use client";

import { useState, useEffect, useRef } from "react";
import { getAuthCallbackUrl, isSupabaseConfigured } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

interface LoginScreenProps {
  initialError?: string;
  onContinueAsGuest?: () => void;
}

const SUPPORTED_LANGUAGES = [
  { code: "hi", name: "हिंदी", english: "Hindi" },
  { code: "en", name: "English", english: "English" },
  { code: "bn", name: "বাংলা", english: "Bengali" },
  { code: "te", name: "తెలుగు", english: "Telugu" },
  { code: "ta", name: "தமிழ்", english: "Tamil" },
  { code: "kn", name: "ಕನ್ನಡ", english: "Kannada" },
  { code: "ml", name: "മലയാളം", english: "Malayalam" },
  { code: "mr", name: "मराठी", english: "Marathi" },
  { code: "gu", name: "ગુજરાતી", english: "Gujarati" },
  { code: "pa", name: "ਪੰਜਾਬੀ", english: "Punjabi" },
  { code: "or", name: "ଓଡ଼ିଆ", english: "Odia" },
];

const FEATURES = [
  {
    icon: "⚡",
    title: "AI Medicine Explanation",
    desc: "Understand what your medicine treats, when to take it, side effects & food interactions in everyday simple words.",
  },
  {
    icon: "📷",
    title: "Prescription Photo Scanner",
    desc: "Upload a picture of doctor prescriptions or medicine strips. AI extracts and explains all medicines at once.",
  },
  {
    icon: "💊",
    title: "Jan Aushadhi Generic Savings",
    desc: "Discover government-approved generic equivalents and save up to 50%–80% on everyday medicine expenses.",
  },
  {
    icon: "👨‍⚕️",
    title: "Registered Pharmacist Help",
    desc: "Free callback and real-time chat with qualified Indian pharmacists whenever you need human clarification.",
  },
];

export default function LoginScreen({
  initialError = "",
  onContinueAsGuest,
}: LoginScreenProps) {
  const { supabase } = useAuth();
  const supabaseReady = isSupabaseConfigured();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  // Reset stuck loading state if page is restored from bfcache or tab refocuses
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
    if (!supabase || !supabaseReady) {
      setError(
        "Authentication is currently connecting. Please refresh the page or check back in a moment."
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
        "Redirect to Google took too long or was blocked. Please check your internet connection and try again."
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
        setError(oauthErr.message || "Failed to start Google sign-in.");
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
      setError("Could not connect to Google sign-in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary flex flex-col justify-between selection:bg-accent/20 selection:text-accent">
      {/* Top Header */}
      <header className="border-b border-border/60 bg-surface/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/25 to-accent/5 border border-accent/40 flex items-center justify-center text-accent font-bold text-xl shadow-lg shadow-accent/5">
              द
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-text-primary">
                  DawaiSathi
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 border border-accent/25 text-accent font-medium">
                  दवाई साथी
                </span>
              </div>
              <p className="text-[11px] text-text-secondary leading-none hidden sm:block">
                AI Medicine Assistant · 11 Indian Languages
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary bg-surface-2/80 px-3 py-1.5 rounded-full border border-border">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Free Access
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 sm:py-12 flex flex-col items-center justify-center">
        <div className="w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Value Proposition & Information */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-medium">
              <span>🩺</span>
              <span>100% Free AI Medicine Guidance For Every Indian</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-text-primary tracking-tight leading-[1.15]">
                Understand Your Medicine <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-amber-200 to-amber-400">
                  In Your Own Language
                </span>
              </h1>
              <p className="text-text-secondary text-base sm:text-lg max-w-xl leading-relaxed">
                 अपनी दवाई का सही नाम, खुराक का समय, परहेज और सावधानियां अपनी मातृभाषा में समझें। Sign in with your Google account to access all features.
              </p>
            </div>

            {/* Feature Cards Grid */}
            <div className="grid sm:grid-cols-2 gap-3.5 pt-2">
              {FEATURES.map((feat) => (
                <div
                  key={feat.title}
                  className="bg-surface/70 border border-border/80 hover:border-accent/30 rounded-xl p-4 transition-all duration-200"
                >
                  <div className="text-2xl mb-2">{feat.icon}</div>
                  <h3 className="text-sm font-semibold text-text-primary mb-1">
                    {feat.title}
                  </h3>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>

            {/* Supported Languages Pills */}
            <div className="pt-2">
              <p className="text-xs font-semibold text-text-secondary mb-2.5 uppercase tracking-wider">
                Supported in 11 Indian Languages
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <span
                    key={lang.code}
                    className="text-xs px-2.5 py-1 rounded-lg bg-surface-2/60 border border-border/70 text-text-secondary"
                  >
                    <span className="text-accent-dim font-medium mr-1">
                      {lang.name}
                    </span>
                    <span className="text-[10px] text-muted">
                      ({lang.english})
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Dedicated Login/Sign Up Box */}
          <div className="lg:col-span-5 w-full flex justify-center">
            <div className="w-full max-w-md bg-surface border border-border/90 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
              {/* Subtle Ambient Glow */}
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-blush/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-6">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-text-primary tracking-tight">
                    Sign in to DawaiSathi
                  </h2>
                  <p className="text-xs sm:text-sm text-text-secondary mt-1">
                    Free, instant access with your Google account
                  </p>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="bg-danger/10 border border-danger/30 rounded-xl p-3.5 text-xs text-danger flex items-start gap-2.5 animate-fade-in">
                    <span className="text-sm leading-none mt-0.5">⚠️</span>
                    <span className="flex-1 leading-normal">{error}</span>
                  </div>
                )}

                {/* Optional Mobile Number Input */}
                <div className="space-y-1.5">
                  <label className="block text-text-secondary text-xs font-medium">
                    Mobile Number{" "}
                    <span className="text-muted font-normal">
                      (optional — for pharmacist callbacks)
                    </span>
                  </label>
                  <div className="flex items-center gap-2 bg-surface-2 border border-border rounded-xl px-3.5 py-2.5 focus-within:border-accent/60 transition-colors">
                    <span className="text-text-secondary text-sm font-medium select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="9876543210"
                      value={phone}
                      onChange={(e) => {
                        setError("");
                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 10));
                      }}
                      className="bg-transparent text-text-primary text-base sm:text-sm flex-1 outline-none placeholder:text-muted/60"
                      aria-label="10-digit mobile number"
                    />
                  </div>
                  {phoneInvalid && (
                    <p className="text-[11px] text-danger">
                      Please enter a full 10-digit number or leave blank
                    </p>
                  )}
                  <p className="text-[11px] text-muted">
                    Your number is stored securely and only used if you ask for a pharmacist phone consultation.
                  </p>
                </div>

                {/* Authentication Options */}
                <div className="space-y-3 pt-1">
                  {/* Google Sign-in Button */}
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="w-full min-h-[48px] flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm py-3 px-4 rounded-xl transition-all duration-150 shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.99] border border-slate-200"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-slate-400 border-t-slate-800 rounded-full animate-spin" />
                        <span>Redirecting to Google...</span>
                      </div>
                    ) : (
                      <>
                        {/* Official Google G Logo */}
                        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>Continue with Google</span>
                      </>
                    )}
                  </button>

                  {/* Or Divider */}
                  {onContinueAsGuest && (
                    <>
                      <div className="flex items-center gap-3 py-1">
                        <div className="flex-1 h-px bg-border/60" />
                        <span className="text-[11px] text-muted font-medium uppercase tracking-wider">
                          or
                        </span>
                        <div className="flex-1 h-px bg-border/60" />
                      </div>

                      {/* Continue as Guest Button */}
                      <button
                        type="button"
                        onClick={onContinueAsGuest}
                        disabled={loading}
                        className="w-full min-h-[48px] flex items-center justify-center gap-2.5 bg-surface-2 hover:bg-surface-2/80 text-text-primary font-medium text-sm py-3 px-4 rounded-xl transition-all duration-150 border border-border hover:border-accent/40 active:scale-[0.99] group"
                      >
                        <span className="text-accent text-base group-hover:scale-110 transition-transform">
                          ✨
                        </span>
                        <span>Continue as Guest</span>
                        <span className="text-[11px] text-accent/90 bg-accent/10 px-2 py-0.5 rounded-full border border-accent/20 font-normal">
                          2 Free Searches
                        </span>
                      </button>
                    </>
                  )}
                </div>

                {/* Privacy & Security Note */}
                <div className="pt-2 border-t border-border/60 text-center space-y-2">
                  <div className="flex items-center justify-center gap-1.5 text-xs text-text-secondary">
                    <span className="text-emerald-400">🔒</span>
                    <span>Private &amp; Secure Cloud Session</span>
                  </div>
                  <p className="text-[11px] text-muted leading-relaxed">
                    By signing in, you can safely track your medicine history, scan prescriptions, and get verified pharmacist support.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6 px-4 text-center space-y-2 bg-surface/40">
        <p className="text-muted text-xs">
          For informational purposes only — not professional medical advice. Always consult your doctor or registered medical practitioner.
        </p>
        <div className="text-xs text-text-secondary flex items-center justify-center gap-3">
          <Link
            href="/privacy"
            className="hover:text-accent transition-colors"
          >
            Privacy Policy
          </Link>
          <span>·</span>
          <Link
            href="/terms"
            className="hover:text-accent transition-colors"
          >
            Terms of Service
          </Link>
          <span>·</span>
          <Link
            href="/disclaimer"
            className="hover:text-accent transition-colors"
          >
            Medical Disclaimer
          </Link>
        </div>
        <p className="text-[11px] text-muted/60">
          © {new Date().getFullYear()} DawaiSathi. Free open medicine assistance for India.
        </p>
      </footer>
    </div>
  );
}
