"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { saveGuestHistoryItem } from "@/lib/guest-history";
import AuthModal from "@/components/AuthModal";
import ImageUpload from "@/components/ImageUpload";
import LanguageSelector from "@/components/LanguageSelector";
import ChatInterface, {
  type JanaushadhiProductInfo,
} from "@/components/ChatInterface";
import UsageBar from "@/components/UsageBar";
import LandingPage from "@/components/LandingPage";
import PrescriptionTab from "@/components/PrescriptionTab";
import JanaushadhiLookup from "@/components/JanaushadhiLookup";
import PharmacistModal from "@/components/PharmacistModal";
import type { Language, UserProfile } from "@/types";
import { LANGUAGE_LABELS } from "@/types";
import { track } from "@/lib/posthog";
import {
  canGuestSearch,
  clearPendingGuestSearch,
  getGuestIndicator,
  getPendingGuestSearch,
  recordGuestSearch,
  setPendingGuestSearch,
} from "@/lib/guest-tracker";

function toTitleCase(s: string) {
  return s
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

type ChatMsg = { role: "user" | "assistant"; content: string };
type AppTab = "explain" | "prescription" | "generics";

const QUICK_EXAMPLES = ["Dolo 650", "Augmentin 625", "Pan-D", "Metformin"];

function AppTool({
  onGoHome,
  initialTab = "explain",
  initialLanguage = "hindi",
  initialMedicine = "",
  initialExplanation = "",
}: {
  onGoHome: () => void;
  initialTab?: AppTab;
  initialLanguage?: Language;
  initialMedicine?: string;
  initialExplanation?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, authLoading, refreshProfile, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState<AppTab>(initialTab);
  const [showAuth, setShowAuth] = useState(false);
  const [authModalConfig, setAuthModalConfig] = useState<{
    title?: string;
    subtitle?: string;
    badge?: string;
    showFeaturesList?: boolean;
  }>({});
  const [guestIndicator, setGuestIndicator] = useState(() => getGuestIndicator());

  useEffect(() => {
    const handleGuestChange = () => setGuestIndicator(getGuestIndicator());
    window.addEventListener("dawai_guest_state_change", handleGuestChange);
    return () =>
      window.removeEventListener("dawai_guest_state_change", handleGuestChange);
  }, []);
  const [pharmacistContext, setPharmacistContext] = useState<{
    medicineName: string;
    language: Language;
    explanation: string;
  } | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const [medicineName, setMedicineName] = useState(initialMedicine);
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [imageBase64, setImageBase64] = useState("");
  const [imageMediaType, setImageMediaType] = useState("");
  const [imageLoading, setImageLoading] = useState(false);

  const [extractedMedicine, setExtractedMedicine] = useState(
    initialExplanation ? initialMedicine : ""
  );
  const [genericName, setGenericName] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("Analyzing your medicine");
  const [error, setError] = useState("");

  // Chat state
  const [showChat, setShowChat] = useState(Boolean(initialExplanation));
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>(
    initialExplanation ? [{ role: "assistant", content: initialExplanation }] : []
  );
  const [janaushadhiMatch, setJanaushadhiMatch] =
    useState<JanaushadhiProductInfo | null>(null);
  const explanationAccum = useRef("");

  const chatRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isLoading) {
      chatRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [isLoading]);

  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (searchParams.get("auth") === "required") setShowAuth(true);
    const errParam = searchParams.get("auth_error");
    if (errParam) {
      setAuthError(errParam);
      setShowAuth(true);
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("auth_error");
      window.history.replaceState({}, "", cleanUrl.pathname + cleanUrl.search);
    }
  }, [searchParams]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    if (showUserMenu) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showUserMenu]);

  const handleImageSelect = (base64: string, mediaType: string) => {
    track("photo_uploaded", { status: "success" });
    setImageBase64(base64);
    setImageMediaType(mediaType);
    setMedicineName("");
    setImageLoading(true);
  };

  const handleImageClear = () => {
    setImageBase64("");
    setImageMediaType("");
    setImageLoading(false);
  };

  const handleSearchAgain = () => {
    setShowChat(false);
    setChatMessages([]);
    setJanaushadhiMatch(null);
    setExtractedMedicine("");
    setGenericName(null);
    setMedicineName("");
    setImageBase64("");
    setImageMediaType("");
    setError("");
    explanationAccum.current = "";
  };

  const handleSubmit = async (overrideMedicine?: string) => {
    if (isLoading) return;
    const medInput = (overrideMedicine ?? medicineName).trim();
    if (!medInput && !imageBase64) {
      setError("Please enter a medicine name or upload a photo");
      return;
    }

    // Client-side 2-search limit for unauthenticated guests
    if (!user && medInput) {
      if (!canGuestSearch(medInput)) {
        setPendingGuestSearch({ medicine: medInput, language, tab: "explain" });
        setAuthModalConfig({
          title: "You've explored 2 medicines for free!",
          subtitle:
            "Create an account to continue exploring medicines, save your medicine history, and unlock all DawaiSathi features.",
          badge: "Free limit reached (2/2 searches)",
          showFeaturesList: true,
        });
        setShowAuth(true);
        return;
      }
    }

    if (overrideMedicine) setMedicineName(overrideMedicine);

    setError("");
    setExtractedMedicine("");
    setGenericName(null);
    setJanaushadhiMatch(null);
    explanationAccum.current = "";
    setLoadingStage(
      imageBase64 && !medInput
        ? "Reading medicine packaging..."
        : "Analyzing medicine..."
    );
    setIsLoading(true);

    let resolvedMedicine = medInput;
    let resolvedGeneric: string | null = null;

    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          medicine_name: medInput,
          language,
          image_base64: imageBase64 || undefined,
          image_media_type: imageMediaType || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 403 && data.limitReached) {
          setPendingGuestSearch({ medicine: medInput, language, tab: "explain" });
          setAuthModalConfig({
            title: "You've explored 2 medicines for free!",
            subtitle:
              "Create an account to continue exploring medicines, save your medicine history, and unlock all DawaiSathi features.",
            badge: "Free limit reached (2/2 searches)",
            showFeaturesList: true,
          });
          setShowAuth(true);
          setIsLoading(false);
          return;
        }
        setError(data.error || "Something went wrong. Please try again.");
        setIsLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setError("Failed to read response");
        setIsLoading(false);
        return;
      }

      setImageLoading(false);

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "status") {
              if (data.step === "explain") {
                setLoadingStage("Preparing simple explanation...");
              } else if (data.step === "translate") {
                setLoadingStage(`Translating into ${LANGUAGE_LABELS[language]}...`);
              }
            } else if (data.type === "medicine_name") {
              resolvedMedicine = data.medicine_name;
              setExtractedMedicine(data.medicine_name);
              if (!medInput && data.medicine_name) {
                setMedicineName(data.medicine_name);
              }
            } else if (data.type === "generic_name") {
              resolvedGeneric = data.generic_name;
              setGenericName(data.generic_name);
            } else if (data.type === "janaushadhi_match") {
              setJanaushadhiMatch({
                ...data.product,
                alternatives: data.alternatives,
              });
            } else if (data.type === "text") {
              explanationAccum.current += data.text;
            } else if (data.type === "done") {
              track("medicine_explained", {
                medicine: resolvedMedicine,
                language,
                source: imageBase64 ? "photo" : "typed",
              });

              if (!user) {
                recordGuestSearch(resolvedMedicine);
                setGuestIndicator(getGuestIndicator());
              }

              if (!data.saved && explanationAccum.current) {
                saveGuestHistoryItem({
                  medicine_name: resolvedMedicine,
                  language,
                  explanation_text: explanationAccum.current,
                  generic_name: resolvedGeneric,
                });
              }

              const initialMsg: ChatMsg = {
                role: "assistant",
                content: explanationAccum.current,
              };
              setChatMessages([initialMsg]);
              setIsLoading(false);
              setShowChat(true);
              if (user) await refreshProfile();
            } else if (data.type === "error") {
              setError(data.error);
              setIsLoading(false);
            }
          } catch {
            // skip malformed SSE
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error. Please try again."
      );
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("dawai_guest_active");
    }
    onGoHome();
  };

  const handleAuthSuccess = async () => {
    setShowAuth(false);
    await refreshProfile();
    const pending = getPendingGuestSearch();
    if (pending?.medicine) {
      clearPendingGuestSearch();
      setMedicineName(pending.medicine);
      if (pending.language) setLanguage(pending.language as Language);
      handleSubmit(pending.medicine);
    } else {
      router.replace("/");
    }
  };

  const displayMedicine = toTitleCase(extractedMedicine || medicineName);
  const canSubmit =
    (medicineName.trim().length > 0 || imageBase64.length > 0) && !isLoading;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/50 app-header">
        <div className="px-4 sm:px-10 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onGoHome}
              className="flex items-center gap-2 font-bold text-sm tracking-wide shrink-0 hover:opacity-80 transition-opacity text-text-primary"
            >
              <span>💊</span>
              <span>DawaiSathi</span>
            </button>
            {showChat && displayMedicine && (
              <>
                <span className="text-white/20">·</span>
                <span className="text-sm text-text-secondary truncate">
                  {displayMedicine}
                </span>
                <span className="text-xs text-muted shrink-0 hidden sm:block">
                  {LANGUAGE_LABELS[language]}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {showChat && (
              <button
                type="button"
                onClick={handleSearchAgain}
                className="text-xs px-3 py-1.5 rounded-full border border-border/70 hover:border-accent/40 transition-all text-text-secondary hover:text-text-primary"
              >
                New search
              </button>
            )}

            <button
              type="button"
              onClick={() => router.push("/history")}
              className="text-xs px-3 py-1.5 rounded-full border border-border/60 hover:border-border transition-all text-text-secondary hover:text-text-primary hidden sm:inline-flex"
            >
              History
            </button>

            {!authLoading &&
              (user ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setShowUserMenu((v) => !v)}
                    className="flex items-center gap-2 rounded-full hover:opacity-85 transition-opacity pl-1 pr-2 py-1 border border-border/50 bg-surface/60"
                  >
                    {user.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.avatar_url}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                        style={{
                          background: "rgba(251,226,167,0.15)",
                          color: "#fbe2a7",
                        }}
                      >
                        {(user.name || "U")[0].toUpperCase()}
                      </div>
                    )}
                    <span className="text-text-secondary text-xs hidden sm:block">
                      {user.name?.split(" ")[0] || "Account"}
                    </span>
                  </button>
                  {showUserMenu && (
                    <div
                      className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border/70 py-1 z-50 shadow-xl"
                      style={{ background: "#12242e" }}
                    >
                      {(user.name || user.email) && (
                        <div className="px-4 py-2 border-b border-white/10">
                          {user.name && (
                            <p className="text-xs font-semibold text-text-primary truncate">
                              {user.name}
                            </p>
                          )}
                          {user.email && (
                            <p className="text-[11px] text-muted truncate">
                              {user.email}
                            </p>
                          )}
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          router.push("/history");
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors"
                      >
                        My History
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          setPharmacistContext({
                            medicineName: displayMedicine || "General Medicine Query",
                            language,
                            explanation: chatMessages[0]?.content || "",
                          });
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors"
                      >
                        Pharmacist Consultations
                      </button>
                      {user.role === "pharmacist" && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserMenu(false);
                            router.push("/pharmacist");
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-emerald-400 hover:bg-surface-2 transition-colors"
                        >
                          Pharmacist Portal
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserMenu(false);
                          handleSignOut();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-danger/80 hover:text-danger hover:bg-surface-2 transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAuth(true)}
                  className="text-xs font-medium px-3.5 py-1.5 rounded-full border border-accent/35 hover:border-accent/70 transition-all"
                  style={{ color: "#fbe2a7" }}
                >
                  Sign in
                </button>
              ))}
          </div>
        </div>
      </header>

      {/* Main */}
      <main
        className={`flex-1 w-full flex flex-col ${
          showChat
            ? "max-w-4xl mx-auto px-4 sm:px-8 pt-0 pb-0"
            : "px-4 sm:px-6"
        }`}
      >
        {/* Mode Tabs */}
        {!showChat && !isLoading && (
          <div className="flex justify-center pt-5">
            <div
              className="flex items-center gap-1 p-1 rounded-xl flex-wrap justify-center"
              style={{
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {(
                [
                  { id: "explain", label: "Explain Medicine" },
                  { id: "prescription", label: "Scan Prescription" },
                  { id: "generics", label: "Jan Aushadhi Prices" },
                ] as { id: AppTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (!user && tab.id === "prescription") {
                      setAuthModalConfig({
                        title: "Sign in to Scan Prescriptions",
                        subtitle:
                          "Prescription photo scanning requires a free DawaiSathi account. Sign in to extract and understand all your medicines.",
                        badge: "Account Required",
                        showFeaturesList: true,
                      });
                      setShowAuth(true);
                      return;
                    }
                    setActiveTab(tab.id);
                  }}
                  className="text-xs sm:text-sm px-3.5 sm:px-4 py-1.5 rounded-lg transition-all font-medium"
                  style={
                    activeTab === tab.id
                      ? {
                          background: "rgba(251,226,167,0.16)",
                          color: "#fbe2a7",
                        }
                      : { color: "#8ba6b5" }
                  }
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Prescription tab */}
        {activeTab === "prescription" && !showChat && (
          <PrescriptionTab
            onGoExplain={() => setActiveTab("explain")}
            isSignedIn={Boolean(user)}
            initialLanguage={language}
            onAskPharmacist={(med, lang, exp) =>
              setPharmacistContext({
                medicineName: med,
                language: lang,
                explanation: exp,
              })
            }
          />
        )}

        {/* Jan Aushadhi directory tab */}
        {activeTab === "generics" && !showChat && (
          <JanaushadhiLookup
            onExplainMedicine={(name) => {
              setActiveTab("explain");
              setMedicineName(name);
              handleSubmit(name);
            }}
          />
        )}

        {/* Explain Medicine form */}
        {activeTab === "explain" && !showChat && !isLoading && (
          <div className="flex-1 flex flex-col items-center justify-center py-6 gap-3">
            <div className="w-full max-w-[680px]">
              <UsageBar
                savedCount={user?.explanation_count}
                isGuest={!user}
                guestUsed={guestIndicator.used}
                guestLimit={guestIndicator.limit}
                onSignInClick={() => {
                  setAuthModalConfig({
                    title: "Sign in to DawaiSathi",
                    subtitle:
                      "Sync your medicine history and unlock unlimited searches",
                    badge: "Free Account",
                    showFeaturesList: true,
                  });
                  setShowAuth(true);
                }}
              />
            </div>

            <div
              className="app-section app-card w-full max-w-[680px] flex flex-col gap-4"
              style={{ animationDelay: "0.05s" }}
            >
              <div>
                <div className="flex items-center gap-2 border-b border-border/70 pb-3 focus-within:border-accent/60 transition-colors">
                  <input
                    type="text"
                    value={medicineName}
                    onChange={(e) => {
                      setError("");
                      setMedicineName(e.target.value);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                    placeholder="Type medicine name — e.g. Paracetamol, Dolo 650, Metformin..."
                    disabled={isLoading}
                    className="flex-1 bg-transparent text-text-primary placeholder-muted/60 focus:outline-none text-sm"
                  />
                  {medicineName && (
                    <button
                      type="button"
                      onClick={() => setMedicineName("")}
                      className="text-xs text-muted hover:text-text-primary px-1.5"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Quick examples */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                  <span className="text-[11px] text-muted">Popular:</span>
                  {QUICK_EXAMPLES.map((med) => (
                    <button
                      key={med}
                      type="button"
                      onClick={() => setMedicineName(med)}
                      className="text-[11px] px-2.5 py-0.5 rounded-full border border-white/10 text-text-secondary hover:border-accent/40 hover:text-accent transition-colors"
                    >
                      {med}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="flex-1 h-px"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                />
                <span className="text-muted/60 text-[11px] tracking-widest">
                  OR PHOTOGRAPH PACKAGING
                </span>
                <div
                  className="flex-1 h-px"
                  style={{ background: "rgba(255,255,255,0.06)" }}
                />
              </div>

              <ImageUpload
                onImageSelect={handleImageSelect}
                onClear={handleImageClear}
                hasImage={!!imageBase64}
                isLoading={imageLoading && isLoading}
              />

              <LanguageSelector
                selected={language}
                onChange={(l) => {
                  track("language_selected", { language: l });
                  setLanguage(l);
                }}
                disabled={isLoading}
              />

              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={!canSubmit}
                className="w-full rounded-xl text-sm font-bold transition-all duration-200 active:scale-[0.99]"
                style={{
                  height: "52px",
                  background: "#fbe2a7",
                  color: "#0d1c24",
                  opacity: canSubmit ? 1 : 0.4,
                  cursor: canSubmit ? "pointer" : "not-allowed",
                }}
              >
                Explain Medicine
              </button>

              {!user && !authLoading && (
                <p className="text-muted text-xs text-center">
                  History saves locally in your browser ·{" "}
                  <button
                    type="button"
                    onClick={() => setShowAuth(true)}
                    className="hover:text-accent transition-colors underline underline-offset-2"
                  >
                    Sign in
                  </button>{" "}
                  to sync across devices
                </p>
              )}

              {error && (
                <p className="text-danger text-xs text-center bg-danger/10 border border-danger/20 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Loading animation + chat */}
        <div
          ref={chatRef}
          className={
            showChat
              ? "flex-1 flex flex-col min-h-0"
              : activeTab === "explain" && isLoading
              ? "flex-1 flex flex-col"
              : ""
          }
        >
          {isLoading && (
            <div className="app-section flex-1 flex flex-col items-center justify-center gap-5 py-16">
              <div className="relative w-14 h-14">
                <div
                  className="absolute inset-0 rounded-full"
                  style={{ border: "2px solid rgba(251,226,167,0.1)" }}
                />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent animate-spin" />
                <div
                  className="absolute inset-3 rounded-full animate-pulse"
                  style={{ background: "rgba(251,226,167,0.08)" }}
                />
              </div>
              <div className="text-center">
                <p className="text-text-primary text-sm font-medium">
                  {loadingStage}
                </p>
                <p className="text-muted text-xs mt-1">
                  Checking Jan Aushadhi generic alternatives too
                </p>
              </div>
            </div>
          )}

          {showChat && (
            <div
              className="app-section flex-1 flex flex-col"
              style={{ animationDelay: "0s" }}
            >
              <ChatInterface
                language={language}
                initialMessages={chatMessages}
                medicineName={displayMedicine}
                genericName={genericName}
                janaushadhiMatch={janaushadhiMatch}
                onAskPharmacist={() => {
                  track("pharmacist_requested", {
                    language,
                    medicine: displayMedicine,
                  });
                  setPharmacistContext({
                    medicineName: displayMedicine,
                    language,
                    explanation: chatMessages[0]?.content || "",
                  });
                }}
              />
            </div>
          )}
        </div>
      </main>

      {!showChat && (
        <footer className="pb-6 pt-2 text-center space-y-1.5">
          <p className="text-muted/50 text-xs">
            For information only — not medical advice
          </p>
          <p className="text-xs" style={{ color: "#4a6a7a" }}>
            <a
              href="/history"
              onClick={(e) => {
                if (!user) {
                  e.preventDefault();
                  setAuthModalConfig({
                    title: "Sign in to View History",
                    subtitle:
                      "Medicine history requires a free DawaiSathi account to securely sync across your devices.",
                    badge: "Account Required",
                    showFeaturesList: true,
                  });
                  setShowAuth(true);
                }
              }}
              className="hover:text-text-secondary transition-colors"
            >
              History
            </a>
            {" · "}
            <a href="/pharmacist" className="hover:text-text-secondary transition-colors">
              Pharmacist Portal
            </a>
            {" · "}
            <a href="/privacy" className="hover:text-text-secondary transition-colors">
              Privacy
            </a>
            {" · "}
            <a href="/terms" className="hover:text-text-secondary transition-colors">
              Terms
            </a>
            {" · "}
            <a href="/disclaimer" className="hover:text-text-secondary transition-colors">
              Disclaimer
            </a>
          </p>
        </footer>
      )}

      {showAuth && (
        <AuthModal
          onClose={() => {
            setShowAuth(false);
            setAuthError("");
          }}
          onSuccess={handleAuthSuccess}
          initialError={authError}
          title={authModalConfig.title}
          subtitle={authModalConfig.subtitle}
          badge={authModalConfig.badge}
          showFeaturesList={authModalConfig.showFeaturesList}
        />
      )}

      {pharmacistContext && (
        <PharmacistModal
          onClose={() => setPharmacistContext(null)}
          onRequireAuth={() => {
            setPharmacistContext(null);
            setShowAuth(true);
          }}
          user={user}
          medicineName={pharmacistContext.medicineName}
          language={pharmacistContext.language}
          explanation={pharmacistContext.explanation}
        />
      )}
    </div>
  );
}

function HomeContent() {
  const { session, user, authLoading } = useAuth();
  const searchParams = useSearchParams();
  const authErrorParam = searchParams.get("auth_error") || "";

  const paramTab = searchParams.get("tab") as AppTab | null;
  const paramMed = searchParams.get("medicine") || "";
  const paramLang = (searchParams.get("lang") as Language | null) || "hindi";

  // Check if guest chose to continue as guest in this browser session
  const [isGuestActive, setIsGuestActive] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const stored = sessionStorage.getItem("dawai_guest_active");
      const guestInfo = getGuestIndicator();
      return (
        stored === "true" ||
        guestInfo.used > 0 ||
        Boolean(paramTab || paramMed)
      );
    }
    return Boolean(paramTab || paramMed);
  });

  const [showApp, setShowApp] = useState(
    Boolean(paramTab || paramMed || searchParams.get("auth") === "required")
  );

  const [appConfig, setAppConfig] = useState<{
    tab: AppTab;
    language: Language;
    medicine: string;
  }>({
    tab:
      paramTab && ["explain", "prescription", "generics"].includes(paramTab)
        ? paramTab
        : "explain",
    language: paramLang,
    medicine: paramMed,
  });

  // When user logs out, clear guest active state so login panel displays over homepage
  const prevUserRef = useRef(user);
  useEffect(() => {
    if (prevUserRef.current && !user) {
      setIsGuestActive(false);
      setShowApp(false);
      if (typeof window !== "undefined") {
        sessionStorage.removeItem("dawai_guest_active");
      }
    }
    prevUserRef.current = user;
  }, [user]);

  useEffect(() => {
    if (user) {
      const pending = getPendingGuestSearch();
      if (pending?.medicine) {
        setAppConfig({
          tab: "explain",
          language: (pending.language as Language) || "hindi",
          medicine: pending.medicine,
        });
        setShowApp(true);
      }
    }
  }, [user]);

  // 1. Loading state: verify Supabase session before rendering content
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="flex items-center gap-3 mb-4 animate-pulse">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/30 flex items-center justify-center text-accent font-bold text-xl">
            द
          </div>
          <span className="font-bold text-xl text-text-primary tracking-tight">
            DawaiSathi
          </span>
        </div>
        <div className="w-6 h-6 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
        <p className="text-text-secondary text-xs mt-3">Connecting to DawaiSathi...</p>
      </div>
    );
  }

  const handleContinueAsGuest = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("dawai_guest_active", "true");
    }
    setIsGuestActive(true);
  };

  // Show login/signup modal on top of the existing website if unauthenticated and not yet continued as guest
  const showInitialAuthModal = !user && !isGuestActive;

  return (
    <>
      {/* 1. Underlying DawaiSathi Website (always preserved) */}
      {showApp ? (
        <AppTool
          onGoHome={() => setShowApp(false)}
          initialTab={appConfig.tab}
          initialLanguage={appConfig.language}
          initialMedicine={appConfig.medicine}
        />
      ) : (
        <LandingPage
          onEnter={(opts) => {
            setAppConfig({
              tab: opts?.tab ?? "explain",
              language: opts?.language ?? "hindi",
              medicine: opts?.medicine ?? "",
            });
            setShowApp(true);
          }}
        />
      )}

      {/* 2. Login/Signup Modal on top with subtle overlay/blur */}
      {showInitialAuthModal && (
        <AuthModal
          onClose={handleContinueAsGuest}
          onSuccess={() => {}}
          initialError={authErrorParam}
          title="Sign in to DawaiSathi"
          subtitle="Understand your medicine in everyday words across 11 Indian languages"
          badge="Welcome"
          showFeaturesList={true}
          showGuestOption={true}
          onContinueAsGuest={handleContinueAsGuest}
          canDismiss={false}
        />
      )}
    </>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="w-5 h-5 border border-accent/30 border-t-accent rounded-full animate-spin" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
