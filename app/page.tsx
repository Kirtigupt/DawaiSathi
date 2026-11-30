"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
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
import ThemeToggle from "@/components/ThemeToggle";
import WalkthroughModal from "@/components/WalkthroughModal";
import NearbyHelp from "@/components/NearbyHelp";
import type { Language, UserProfile } from "@/types";
import { LANGUAGE_LABELS } from "@/types";
import { track } from "@/lib/posthog";
import type { SiteLanguage } from "@/lib/ui-translations";
import { UI_TRANSLATIONS } from "@/lib/ui-translations";

function toTitleCase(s: string) {
  return s
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

type ChatMsg = { role: "user" | "assistant"; content: string };
type AppTab = "explain" | "prescription" | "generics" | "nearby";

const QUICK_EXAMPLES = ["Dolo 650", "Augmentin 625", "Pan-D", "Metformin 500"];

function AppTool({
  onGoHome,
  initialTab = "explain",
  initialLanguage = "hindi",
  initialMedicine = "",
  initialExplanation = "",
  siteLanguage = "english",
  onSiteLanguageChange,
}: {
  onGoHome: () => void;
  initialTab?: AppTab;
  initialLanguage?: Language;
  initialMedicine?: string;
  initialExplanation?: string;
  siteLanguage?: SiteLanguage;
  onSiteLanguageChange?: (lang: SiteLanguage) => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, authLoading, refreshProfile, signOut } = useAuth();

  const [activeTab, setActiveTab] = useState<AppTab>(initialTab);
  const [explainStep, setExplainStep] = useState<"choose_language" | "choose_method">(
    initialMedicine || initialExplanation ? "choose_method" : "choose_language"
  );
  const [explainMethod, setExplainMethod] = useState<"type" | "upload">("type");
  const t = UI_TRANSLATIONS[siteLanguage || "english"] || UI_TRANSLATIONS.english;

  const [showAuth, setShowAuth] = useState(false);
  const [authModalConfig, setAuthModalConfig] = useState<{
    title?: string;
    subtitle?: string;
    badge?: string;
    showFeaturesList?: boolean;
  }>({});
  const [pharmacistContext, setPharmacistContext] = useState<{
    medicineName: string;
    language: Language;
    explanation: string;
  } | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showTour, setShowTour] = useState(false);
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
    if (searchParams.get("auth") === "required" && !user) setShowAuth(true);
    const errParam = searchParams.get("auth_error");
    if (errParam) {
      if (!user) {
        setAuthError(errParam);
        setShowAuth(true);
      }
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("auth_error");
      window.history.replaceState({}, "", cleanUrl.pathname + cleanUrl.search);
    }
  }, [searchParams, user]);

  useEffect(() => {
    if (user) {
      setAuthError("");
      setShowAuth(false);
    }
  }, [user]);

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

    // Require authentication
    if (!user) {
      setAuthModalConfig({
        title: "Sign in to DawaiSathi",
        subtitle:
          "Sign in with Google to explore medicines, get explanations in your language, and save your search history.",
        badge: "Authentication Required",
        showFeaturesList: true,
      });
      setShowAuth(true);
      return;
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
        if (res.status === 401) {
          setAuthModalConfig({
            title: "Sign in to DawaiSathi",
            subtitle:
              "Sign in with Google to explore medicines, get explanations in your language, and save your search history.",
            badge: "Authentication Required",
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
    onGoHome();
  };

  const handleAuthSuccess = async () => {
    setShowAuth(false);
    await refreshProfile();
    router.replace("/");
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
                {t.app.newSearch}
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowTour(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 transition-all cursor-pointer shadow-sm"
              title={t.app.quickGuide}
            >
              <span>✨</span> <span className="hidden xs:inline">{t.app.quickGuide}</span>
            </button>

            <button
              type="button"
              onClick={() => router.push("/history")}
              className="text-xs px-3 py-1.5 rounded-full border border-border/80 hover:border-border transition-all text-text-secondary hover:text-text-primary hidden sm:inline-flex"
            >
              {t.app.history}
            </button>

            {/* Bilingual Switcher */}
            {onSiteLanguageChange && (
              <div className="flex items-center rounded-xl border border-border bg-surface-2 p-0.5 text-xs font-semibold shadow-2xs">
                <button
                  type="button"
                  onClick={() => onSiteLanguageChange("english")}
                  className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                    siteLanguage === "english"
                      ? "bg-accent text-slate-900 shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                  title="English"
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onSiteLanguageChange("hindi")}
                  className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                    siteLanguage === "hindi"
                      ? "bg-accent text-slate-900 shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                  title="हिंदी"
                >
                  हिंदी
                </button>
              </div>
            )}

            <ThemeToggle showLabel />

            {!authLoading &&
              (user ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => setShowUserMenu((v) => !v)}
                    className="flex items-center gap-2 rounded-full hover:opacity-85 transition-opacity pl-1 pr-2 py-1 border border-border bg-surface shadow-sm"
                  >
                    {user.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.avatar_url}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-full object-cover border border-border"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold bg-accent/20 text-accent border border-accent/30">
                        {(user.name || "U")[0].toUpperCase()}
                      </div>
                    )}
                    <span className="text-text-secondary text-xs hidden sm:block">
                      {user.name?.split(" ")[0] || t.app.account}
                    </span>
                  </button>
                  {showUserMenu && (
                    <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-surface py-1 z-50 shadow-xl">
                      {(user.name || user.email) && (
                        <div className="px-4 py-2 border-b border-border/80">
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
                        {t.app.myHistory}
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
                        {t.app.askPharmacist}
                      </button>
                      {user.role === "pharmacist" && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowUserMenu(false);
                            router.push("/pharmacist");
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-emerald-500 hover:bg-surface-2 transition-colors"
                        >
                          {t.app.pharmacistPortal}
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
                        {t.app.logout}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowAuth(true)}
                  className="text-xs font-medium px-3.5 py-1.5 rounded-full border border-accent/40 hover:border-accent text-accent bg-accent/10 transition-all"
                >
                  {t.nav.signIn}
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
            <div className="flex items-center gap-1.5 p-1.5 rounded-2xl flex-wrap justify-center bg-surface-2 border border-border shadow-sm">
              {(
                [
                  { id: "explain", label: siteLanguage === "hindi" ? "🔍 दवाई समझें" : "🔍 Explain Medicine" },
                  { id: "prescription", label: siteLanguage === "hindi" ? "📸 पर्चा स्कैन करें" : "📸 Scan Prescription" },
                  { id: "generics", label: siteLanguage === "hindi" ? "💰 जन औषधि दवाएं" : "💰 Jan Aushadhi Prices" },
                  { id: "nearby", label: siteLanguage === "hindi" ? "📍 नज़दीकी स्वास्थ्य केंद्र" : "📍 Nearby Healthcare" },
                ] as { id: AppTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    if (!user && tab.id === "prescription") {
                      setAuthModalConfig({
                        title: t.app.prescriptionAuthTitle,
                        subtitle: t.app.prescriptionAuthSubtitle,
                        badge: t.app.prescriptionAuthBadge,
                        showFeaturesList: true,
                      });
                      setShowAuth(true);
                      return;
                    }
                    setActiveTab(tab.id);
                  }}
                  className={`text-xs sm:text-sm px-3.5 sm:px-4 py-2 rounded-xl transition-all font-semibold flex items-center gap-1.5 cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-accent text-slate-900 shadow-md font-bold scale-[1.02]"
                      : "text-text-secondary hover:text-text-primary hover:bg-surface"
                  }`}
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
            siteLanguage={siteLanguage}
            onExplainMedicine={(name) => {
              setActiveTab("explain");
              setMedicineName(name);
              handleSubmit(name);
            }}
          />
        )}

        {/* Nearby healthcare tab */}
        {activeTab === "nearby" && !showChat && (
          <div className="flex-1 flex flex-col py-6 px-4 max-w-4xl mx-auto w-full gap-5 app-section">
            <div className="app-card">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 mb-3 border-b border-border">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-text-primary">
                    {t.app.nearbyTitle}
                  </h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    {t.app.nearbySubtitle}
                  </p>
                </div>
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full w-fit bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {t.app.liveLocation}
                </span>
              </div>
              <NearbyHelp />
            </div>
          </div>
        )}

        {/* Explain Medicine form (2-step guided flow: Language first, then Upload photo or Type name) */}
        {activeTab === "explain" && !showChat && !isLoading && (
          <div className="flex-1 flex flex-col items-center justify-center py-6 gap-3">
            {user && (
              <div className="w-full max-w-[680px]">
                <UsageBar savedCount={user?.explanation_count} />
              </div>
            )}

            <div
              className="app-section app-card w-full max-w-[680px] flex flex-col gap-4 shadow-lg"
              style={{ animationDelay: "0.05s" }}
            >
              {/* Step 1: Choose Language */}
              {explainStep === "choose_language" ? (
                <div className="space-y-4">
                  <div className="pb-3 border-b border-border/80 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-text-primary">
                        {t.explainFlow.chooseLanguageTitle}
                      </h2>
                      <p className="text-xs text-text-secondary mt-0.5">
                        {t.explainFlow.chooseLanguageSubtitle}
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-accent/15 text-accent border border-accent/30">
                      {t.app.step1of2}
                    </span>
                  </div>

                  <LanguageSelector
                    selected={language}
                    onChange={(l) => {
                      track("language_selected", { language: l });
                      setLanguage(l);
                      setExplainStep("choose_method");
                    }}
                    disabled={isLoading}
                  />

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setExplainStep("choose_method")}
                      className="w-full h-11 rounded-xl text-sm font-bold bg-accent text-slate-900 shadow-md hover:opacity-95 active:scale-[0.99] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>{t.app.continueToInput}</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Step 2: Choose Method (Upload Photo OR Type Name) */
                <div className="space-y-4">
                  <div className="pb-3 border-b border-border/80 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-text-primary">
                        {t.explainFlow.chooseMethodTitle}
                      </h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-text-secondary">
                          {t.app.languageLabel} <strong className="text-text-primary">{LANGUAGE_LABELS[language]}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setExplainStep("choose_language")}
                          className="text-xs text-accent hover:underline font-semibold cursor-pointer"
                        >
                          {t.explainFlow.changeLanguage}
                        </button>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-accent/15 text-accent border border-accent/30">
                      {t.app.step2of2}
                    </span>
                  </div>

                  {/* 2 Method Selectors */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setExplainMethod("type")}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        explainMethod === "type"
                          ? "bg-accent/15 border-accent shadow-sm"
                          : "bg-surface-2 border-border hover:bg-surface-3"
                      }`}
                    >
                      <div className="text-xl mb-1.5">✍️</div>
                      <div className="font-bold text-xs sm:text-sm text-text-primary">
                        {t.explainFlow.typeMedicineTitle}
                      </div>
                      <div className="text-[11px] text-text-secondary mt-0.5 hidden sm:block">
                        {t.explainFlow.typeMedicineDesc}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExplainMethod("upload")}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                        explainMethod === "upload"
                          ? "bg-accent/15 border-accent shadow-sm"
                          : "bg-surface-2 border-border hover:bg-surface-3"
                      }`}
                    >
                      <div className="text-xl mb-1.5">📷</div>
                      <div className="font-bold text-xs sm:text-sm text-text-primary">
                        {t.explainFlow.uploadPhotoTitle}
                      </div>
                      <div className="text-[11px] text-text-secondary mt-0.5 hidden sm:block">
                        {t.explainFlow.uploadPhotoDesc}
                      </div>
                    </button>
                  </div>

                  {/* Method Content */}
                  {explainMethod === "type" ? (
                    <div className="space-y-3 pt-1">
                      <div className="flex items-center gap-2.5 bg-surface-2 border border-border rounded-xl px-3.5 py-2.5 focus-within:border-accent transition-all">
                        <span className="text-base text-muted">🔍</span>
                        <input
                          type="text"
                          value={medicineName}
                          onChange={(e) => {
                            setError("");
                            setMedicineName(e.target.value);
                          }}
                          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                          placeholder={t.explainFlow.placeholder}
                          disabled={isLoading}
                          autoFocus
                          className="flex-1 bg-transparent text-text-primary placeholder:text-muted/70 focus:outline-none text-sm"
                        />
                        {medicineName && (
                          <button
                            type="button"
                            onClick={() => setMedicineName("")}
                            className="text-xs text-muted hover:text-text-primary px-1.5 cursor-pointer"
                          >
                            {t.app.clear}
                          </button>
                        )}
                      </div>

                      {/* Popular suggestions */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-muted font-medium">{t.app.examplesLabel}</span>
                        {["Lenol ER", "Dolo 650", "Augmentin 625", "Pan-D", "Metformin 500"].map((med) => (
                          <button
                            key={med}
                            type="button"
                            onClick={() => setMedicineName(med)}
                            className="text-[11px] px-2.5 py-0.5 rounded-full border border-border text-text-secondary hover:border-accent hover:text-accent bg-surface-2/80 transition-all active:scale-95 shadow-2xs cursor-pointer"
                          >
                            💊 {med}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2 pt-1">
                      <ImageUpload
                        onImageSelect={handleImageSelect}
                        onClear={handleImageClear}
                        hasImage={!!imageBase64}
                        isLoading={imageLoading && isLoading}
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSubmit()}
                    disabled={!canSubmit}
                    className="w-full h-12 rounded-xl text-sm font-bold transition-all duration-200 active:scale-[0.99] bg-accent text-slate-900 shadow-md hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{t.explainFlow.explainButton}</span>
                    <span>✨</span>
                  </button>

                  {error && (
                    <p className="text-danger text-xs text-center bg-danger/10 border border-danger/20 rounded-xl px-3 py-2">
                      {error}
                    </p>
                  )}
                </div>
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
                onLanguageChange={(newLang) => {
                  track("language_selected", { language: newLang });
                  setLanguage(newLang);
                }}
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
          siteLanguage={siteLanguage}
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

      <WalkthroughModal
        isOpen={showTour}
        onClose={() => setShowTour(false)}
        language={siteLanguage}
      />
    </div>
  );
}

function HomeContent() {
  const { session, user, authLoading } = useAuth();
  const searchParams = useSearchParams();
  const authErrorParam = user ? "" : searchParams.get("auth_error") || "";

  useEffect(() => {
    if (user && typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (url.searchParams.has("auth_error") || url.searchParams.has("auth")) {
        url.searchParams.delete("auth_error");
        url.searchParams.delete("auth");
        window.history.replaceState({}, "", url.pathname + url.search);
      }
    }
  }, [user]);

  const paramTab = searchParams.get("tab") as AppTab | null;
  const paramMed = searchParams.get("medicine") || "";
  const paramLang = (searchParams.get("lang") as Language | null) || "hindi";

  const isDevAuth =
    searchParams.get("dev_auth") === "1" ||
    searchParams.get("test_user") === "1" ||
    (typeof window !== "undefined" && Boolean(localStorage.getItem("dawaisathi_dev_user")));

  const [siteLanguage, setSiteLanguage] = useState<SiteLanguage>("english");

  useEffect(() => {
    const saved = typeof window !== "undefined" && (localStorage.getItem("dawaisathi_site_lang") as SiteLanguage | null);
    if (saved === "hindi" || saved === "english") {
      setSiteLanguage(saved);
    }
  }, []);

  const handleSiteLanguageChange = (lang: SiteLanguage) => {
    setSiteLanguage(lang);
    if (typeof window !== "undefined") {
      localStorage.setItem("dawaisathi_site_lang", lang);
    }
  };

  const [showGlobalTour, setShowGlobalTour] = useState(false);
  const [hasCompletedInitialTour, setHasCompletedInitialTour] = useState(true);

  // Requirement 1: First-time visitor flow
  // Show complete tour on first visit, then show Sign In modal.
  useEffect(() => {
    if (typeof window !== "undefined") {
      const seen = Boolean(localStorage.getItem("dawaisathi_seen_tour"));
      if (!seen && !user && !isDevAuth) {
        setShowGlobalTour(true);
        setHasCompletedInitialTour(false);
      } else {
        setHasCompletedInitialTour(true);
      }
    }
  }, [user, isDevAuth]);

  const handleTourComplete = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("dawaisathi_seen_tour", "1");
    }
    setHasCompletedInitialTour(true);
    setShowGlobalTour(false);
  };

  const [showApp, setShowApp] = useState(
    Boolean(paramTab || paramMed || searchParams.get("auth") === "required" || isDevAuth)
  );

  const [appConfig, setAppConfig] = useState<{
    tab: AppTab;
    language: Language;
    medicine: string;
  }>({
    tab:
      paramTab && ["explain", "prescription", "generics", "nearby"].includes(paramTab)
        ? paramTab
        : "explain",
    language: paramLang,
    medicine: paramMed,
  });

  // When user logs out, return to landing view so login panel displays over homepage
  const prevUserRef = useRef(user);
  useEffect(() => {
    if (prevUserRef.current && !user && !isDevAuth) {
      setShowApp(false);
    }
    prevUserRef.current = user;
  }, [user, isDevAuth]);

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

  // Show login/signup modal on top of the website if unauthenticated and not currently on the initial tour
  const showInitialAuthModal = !user && !isDevAuth && !showGlobalTour;

  return (
    <>
      {/* 1. Underlying DawaiSathi Website (blurred when unauthenticated) */}
      <div className={showInitialAuthModal ? "filter blur-sm pointer-events-none select-none transition-all duration-300" : ""}>
        {showApp ? (
          <AppTool
            onGoHome={() => setShowApp(false)}
            initialTab={appConfig.tab}
            initialLanguage={appConfig.language}
            initialMedicine={appConfig.medicine}
            siteLanguage={siteLanguage}
            onSiteLanguageChange={handleSiteLanguageChange}
          />
        ) : (
          <LandingPage
            onOpenTour={() => setShowGlobalTour(true)}
            siteLanguage={siteLanguage}
            onSiteLanguageChange={handleSiteLanguageChange}
            onEnter={(opts) => {
              if (!user && !isDevAuth) {
                return;
              }
              setAppConfig({
                tab: opts?.tab ?? "explain",
                language: opts?.language ?? "hindi",
                medicine: opts?.medicine ?? "",
              });
              setShowApp(true);
            }}
          />
        )}
      </div>

      {/* 2. Login/Signup Modal on top with subtle overlay/blur */}
      {showInitialAuthModal && (
        <AuthModal
          onClose={() => {}}
          onSuccess={() => {}}
          onOpenTour={() => setShowGlobalTour(true)}
          initialError={authErrorParam}
          title={siteLanguage === "hindi" ? "दवाई साथी में साइन इन करें" : "Sign in to DawaiSathi"}
          subtitle={
            siteLanguage === "hindi"
              ? "11 भारतीय भाषाओं में अपनी दवाइयों को आसान शब्दों में समझें"
              : "Understand your medicine in everyday words across 11 Indian languages"
          }
          badge={siteLanguage === "hindi" ? "स्वागत है" : "Welcome"}
          showFeaturesList={true}
          canDismiss={false}
          siteLanguage={siteLanguage}
        />
      )}

      {/* 3. Global Interactive Walkthrough Modal (unblurred, above everything) */}
      <WalkthroughModal
        isOpen={showGlobalTour}
        onClose={handleTourComplete}
        onComplete={handleTourComplete}
        language={siteLanguage}
      />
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
