"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import AuthModal from "@/components/AuthModal";
import { useAuth } from "@/components/AuthProvider";
import ThemeToggle from "@/components/ThemeToggle";
import WalkthroughModal from "@/components/WalkthroughModal";
import type { Language } from "@/types";
import type { SiteLanguage } from "@/lib/ui-translations";
import { UI_TRANSLATIONS } from "@/lib/ui-translations";

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) => e.isIntersecting && e.target.classList.add("revealed")
        ),
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

function CountUp({
  value,
  suffix = "",
  duration = 1400,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const ran = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !ran.current) {
          ran.current = true;
          obs.disconnect();
          const t0 = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - t0) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(Math.round(eased * value));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

const LANG_OPTIONS: { key: Language; label: string }[] = [
  { key: "hindi", label: "हिंदी" },
  { key: "english", label: "English" },
  { key: "bengali", label: "বাংলা" },
  { key: "gujarati", label: "ગુજરાતી" },
  { key: "kannada", label: "ಕನ್ನಡ" },
  { key: "malayalam", label: "മലയാളം" },
  { key: "marathi", label: "मराठी" },
  { key: "odia", label: "ଓଡ଼ିଆ" },
  { key: "punjabi", label: "ਪੰਜਾਬੀ" },
  { key: "tamil", label: "தமிழ்" },
  { key: "telugu", label: "తెలుగు" },
];

const QUICK_EXAMPLES = ["Dolo 650", "Augmentin 625", "Pan-D", "Metformin"];

const MEDICINE_WORDS = [
  { lang: "हिंदी", word: "दवाई" },
  { lang: "English", word: "Medicine" },
  { lang: "বাংলা", word: "ওষুধ" },
  { lang: "ਪੰਜਾਬੀ", word: "ਦਵਾਈ" },
  { lang: "ગુજરાતી", word: "દવા" },
  { lang: "ಕನ್ನಡ", word: "ಔಷಧ" },
  { lang: "മലയാളം", word: "മരുന്ന്" },
  { lang: "मराठी", word: "औषध" },
  { lang: "ଓଡ଼ିଆ", word: "ଔଷଧ" },
  { lang: "தமிழ்", word: "மருந்து" },
  { lang: "తెలుగు", word: "మందు" },
];

const STEPS = [
  {
    n: "01",
    title: "Type or photograph",
    desc: "Type a medicine name, upload a blister strip photo, or scan a full multi-medicine prescription.",
  },
  {
    n: "02",
    title: "AI reads & checks generics",
    desc: "Our AI identifies the medicine, extracts its active salt, and matches cheaper PMBJP Jan Aushadhi generics.",
  },
  {
    n: "03",
    title: "Explained in your language",
    desc: "Get a clear, jargon-free explanation in any of 11 Indian languages — plus follow-up chat and nearby pharmacies.",
  },
];

const FEATURES = [
  {
    title: "11 Indian Languages",
    desc: "Hindi, English, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, and Telugu.",
  },
  {
    title: "Smart Photo & Strip OCR",
    desc: "Point your camera at any blister strip, bottle, or box — works even when tilted or slightly blurry.",
  },
  {
    title: "Prescription Scanner",
    desc: "Upload an entire printed or handwritten prescription to extract and explain up to 8 medicines together.",
  },
  {
    title: "Jan Aushadhi Generic Savings",
    desc: "Matches 2,439 official PMBJP government generic medicines so you can compare affordable alternatives.",
  },
  {
    title: "Follow-up Medicine Chat",
    desc: "Ask follow-up questions about food timing, side effects, and precautions in your own language.",
  },
  {
    title: "Free Pharmacist Request",
    desc: "Request a free pharmacist callback or chat when pharmacists are online, plus locate nearby medical stores.",
  },
];

function SectionLabel({ children }: { children: string }) {
  return (
    <p
      className="text-xs font-semibold tracking-widest uppercase mb-3"
      style={{ color: "#fbe2a7" }}
    >
      {children}
    </p>
  );
}

export default function LandingPage({
  onEnter,
  onOpenTour,
  siteLanguage = "english",
  onSiteLanguageChange,
}: {
  onEnter: (opts?: { language?: Language; medicine?: string; tab?: "explain" | "prescription" | "generics" | "nearby" }) => void;
  onOpenTour?: () => void;
  siteLanguage?: SiteLanguage;
  onSiteLanguageChange?: (lang: SiteLanguage) => void;
}) {
  const router = useRouter();
  const { user: navUser, authLoading, signOut } = useAuth();
  const [siteLang, setSiteLang] = useState<SiteLanguage>(siteLanguage);
  const [selectedLang, setSelectedLang] = useState<Language>(siteLanguage === "hindi" ? "hindi" : "english");

  useEffect(() => {
    if (siteLanguage) {
      setSiteLang(siteLanguage);
      if (siteLanguage === "hindi") setSelectedLang("hindi");
    }
  }, [siteLanguage]);

  const handleSiteLangChange = (lang: SiteLanguage) => {
    setSiteLang(lang);
    if (lang === "hindi") setSelectedLang("hindi");
    onSiteLanguageChange?.(lang);
  };

  const t = UI_TRANSLATIONS[siteLang] || UI_TRANSLATIONS.english;
  const [showGetStartedModal, setShowGetStartedModal] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [parallaxY, setParallaxY] = useState(0);
  const [showNavMenu, setShowNavMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [authError, setAuthError] = useState("");
  const navMenuRef = useRef<HTMLDivElement>(null);
  useScrollReveal();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const errParam = params.get("auth_error");
    if (errParam) {
      setAuthError(errParam);
      setShowAuth(true);
      params.delete("auth_error");
      const qs = params.toString();
      window.history.replaceState(
        {},
        "",
        window.location.pathname + (qs ? `?${qs}` : "")
      );
    }
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        navMenuRef.current &&
        !navMenuRef.current.contains(e.target as Node)
      ) {
        setShowNavMenu(false);
      }
    };
    if (showNavMenu) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [showNavMenu]);

  useEffect(() => {
    const handler = () => {
      const y = window.scrollY;
      setScrolled(y > 50);
      setParallaxY(y * 0.35);
      const total = document.body.scrollHeight - window.innerHeight;
      setScrollProgress(total > 0 ? y / total : 0);
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const marqueeItems = [...MEDICINE_WORDS, ...MEDICINE_WORDS];

  return (
    <div className="bg-background text-text-primary min-h-screen">
      {/* Scroll progress bar */}
      <div
        className="fixed top-0 left-0 z-[200] h-[2px] pointer-events-none"
        style={{
          width: `${scrollProgress * 100}%`,
          background: "linear-gradient(to right, #f59e0b, #10b981)",
          boxShadow: "0 0 8px rgba(245,158,11,0.5)",
        }}
      />

      {/* STICKY NAVBAR */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-5 sm:px-10 py-3.5 transition-all duration-300"
        style={
          scrolled
            ? {
                background: "var(--header-bg)",
                backdropFilter: "blur(14px)",
                borderBottom: "1px solid var(--border)",
              }
            : {}
        }
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">💊</span>
          <span className="font-bold text-base tracking-wide text-text-primary">
            DawaiSathi
          </span>
          <span className="text-xs hidden xs:inline text-accent/80 font-medium">
            दवाई साथी
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-6 text-sm text-text-secondary">
          <a
            href="#how-it-works"
            className="hover:text-text-primary transition-colors no-underline"
          >
            {t.nav.howItWorks}
          </a>
          <a
            href="#languages"
            className="hover:text-text-primary transition-colors no-underline"
          >
            {t.nav.languages}
          </a>
          <button
            type="button"
            onClick={() => onEnter({ tab: "generics" })}
            className="hover:text-text-primary transition-colors bg-transparent border-0 cursor-pointer p-0"
          >
            {t.nav.janAushadhi}
          </button>
          <button
            type="button"
            onClick={() => router.push("/history")}
            className="hover:text-text-primary transition-colors bg-transparent border-0 cursor-pointer p-0"
          >
            {t.nav.history}
          </button>
          <button
            type="button"
            onClick={() => (onOpenTour ? onOpenTour() : setShowTour(true))}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 transition-all cursor-pointer shadow-sm"
          >
            <span>✨</span> {t.nav.quickTour}
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Bilingual Language Switcher */}
          <div className="flex items-center rounded-xl border border-border bg-surface-2 p-0.5 text-xs font-semibold shadow-2xs">
            <button
              type="button"
              onClick={() => handleSiteLangChange("english")}
              className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                siteLang === "english"
                  ? "bg-accent text-slate-900 shadow-xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
              title="English"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => handleSiteLangChange("hindi")}
              className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                siteLang === "hindi"
                  ? "bg-accent text-slate-900 shadow-xs"
                  : "text-text-secondary hover:text-text-primary"
              }`}
              title="हिंदी"
            >
              हिंदी
            </button>
          </div>

          <ThemeToggle showLabel />

          {!authLoading &&
            (navUser ? (
            <div className="relative" ref={navMenuRef}>
              <button
                type="button"
                onClick={() => setShowNavMenu((v) => !v)}
                className="flex items-center gap-2 rounded-full hover:opacity-80 transition-opacity"
              >
                {navUser.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={navUser.avatar_url}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-border"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold bg-accent/20 text-accent border border-accent/30">
                    {(navUser.name || "U")[0].toUpperCase()}
                  </div>
                )}
                <span className="text-sm hidden sm:block text-text-secondary">
                  {navUser.name?.split(" ")[0] || ""}
                </span>
              </button>
              {showNavMenu && (
                <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-surface py-1 z-50 shadow-xl">
                  {(navUser.name || navUser.email) && (
                    <div className="px-4 py-2 border-b border-border/80">
                      {navUser.name && (
                        <p className="text-xs font-semibold text-text-primary truncate">
                          {navUser.name}
                        </p>
                      )}
                      {navUser.email && (
                        <p className="text-[11px] text-muted truncate">
                          {navUser.email}
                        </p>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShowNavMenu(false);
                      onEnter({ language: selectedLang });
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors"
                  >
                    {t.nav.openApp}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNavMenu(false);
                      router.push("/history");
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors"
                  >
                    {t.nav.myHistory}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNavMenu(false);
                      router.push("/pharmacist");
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-2"
                  >
                    {t.nav.pharmacistPortal}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setShowNavMenu(false);
                      await signOut();
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-danger/80 hover:text-danger hover:bg-surface-2"
                  >
                    {t.nav.logout}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowAuth(true)}
              className="text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl transition-all active:scale-95"
              style={{
                background: "rgba(251,226,167,0.1)",
                color: "#fbe2a7",
                border: "1px solid rgba(251,226,167,0.22)",
              }}
            >
              {t.nav.signIn}
            </button>
          ))}
        </div>
      </nav>

      {/* HERO */}
      <section
        className="min-h-screen flex flex-col relative overflow-hidden"
        style={{
          backgroundImage:
            "url('/background/dawaisathi_minimalist_background.png')",
          backgroundSize: "cover",
          backgroundPosition: `50% ${-parallaxY * 0.3}px`,
        }}
      >
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, var(--background) 82%)",
            zIndex: 1,
          }}
        />

        <div className="h-[28vh] sm:h-[34vh]" style={{ zIndex: 2 }} />

        <main
          className="relative flex flex-col items-center px-6 pb-16 text-center"
          style={{ zIndex: 2 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-5 border border-emerald-500/30 bg-emerald-500/10 backdrop-blur-sm shadow-sm">
            <span className="w-2 h-2 rounded-full animate-pulse bg-emerald-500" />
            <span className="text-xs font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
              {t.hero.badge}
            </span>
          </div>

          <h1
            className="font-extrabold leading-tight mb-4 max-w-3xl text-text-primary"
            style={{ fontSize: "clamp(2rem, 5vw, 3.4rem)" }}
          >
            {t.hero.heading1}
            <br />
            <span className="bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-600 dark:from-amber-300 dark:via-amber-400 dark:to-emerald-400 bg-clip-text text-transparent">
              {t.hero.heading2}
            </span>
          </h1>

          <p className="text-base sm:text-lg mb-7 max-w-xl leading-relaxed text-text-secondary font-normal">
            {t.hero.subheading}
          </p>

          {/* Language pills */}
          <div className="flex flex-wrap justify-center gap-2 mb-7 max-w-2xl">
            {LANG_OPTIONS.map((lang) => (
              <button
                key={lang.key}
                type="button"
                onClick={() => setSelectedLang(lang.key)}
                className={`text-xs sm:text-sm px-3.5 py-1.5 rounded-full transition-all border ${
                  selectedLang === lang.key
                    ? "border-accent text-slate-900 bg-accent font-semibold shadow-md"
                    : "border-border bg-surface text-text-secondary hover:border-accent/50 hover:text-text-primary hover:bg-surface-2"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {/* Single Get Started CTA */}
          <div className="flex items-center justify-center mb-6">
            <button
              type="button"
              onClick={() => setShowGetStartedModal(true)}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-base sm:text-lg transition-all duration-200 active:scale-95 shadow-xl bg-accent text-slate-900 hover:opacity-95 cursor-pointer hover:shadow-accent/25"
            >
              <span>{t.hero.getStarted}</span>
            </button>
          </div>
        </main>
      </section>

      {/* STATS BAR */}
      <section className="bg-surface-2/70 border-y border-border py-10">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {[
            { countTo: 11, suffix: "", display: null, label: "Indian Languages" },
            {
              countTo: 2439,
              suffix: "",
              display: null,
              label: "Jan Aushadhi Generics",
            },
            { countTo: null, suffix: "", display: "<10s", label: "Response Time" },
            { countTo: null, suffix: "", display: "100%", label: "Free Forever" },
          ].map(({ countTo, suffix, display, label }, i) => (
            <div key={label} data-reveal data-delay={String(i + 1)}>
              <p
                className="font-extrabold mb-1 text-accent"
                style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}
              >
                {countTo !== null ? (
                  <CountUp value={countTo} suffix={suffix} />
                ) : (
                  display
                )}
              </p>
              <p
                className="text-xs tracking-widest uppercase"
                style={{ color: "#6b8a9a" }}
              >
                {label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* PROBLEM / CONTEXT */}
      <section className="py-24 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="grid sm:grid-cols-2 gap-12 items-center">
            <div data-reveal="left">
              <SectionLabel>The Problem</SectionLabel>
              <h2
                className="font-bold leading-tight mb-5"
                style={{ fontSize: "clamp(1.8rem, 3.5vw, 2.6rem)" }}
              >
                73 crore Indians can&apos;t read their prescription
              </h2>
              <p
                className="leading-relaxed mb-4"
                style={{ color: "#a8bec9" }}
              >
                Most medicine labels, prescriptions, and leaflets in India are
                written in English — a language that the majority of patients
                don&apos;t fully read or understand.
              </p>
              <p className="leading-relaxed" style={{ color: "#a8bec9" }}>
                This creates confusion, missed doses, and unnecessary spending.
                DawaiSathi bridges that gap — instantly, in your own mother
                tongue, with government generic alternatives.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4" data-reveal="right">
              {[
                {
                  countTo: 73,
                  suffix: " Cr",
                  display: null,
                  desc: "Indians don't read English fluently",
                },
                {
                  countTo: 22,
                  suffix: "",
                  display: null,
                  desc: "Official languages in India",
                },
                {
                  countTo: 40,
                  suffix: "%",
                  display: null,
                  desc: "Medication errors from misunderstanding",
                },
                {
                  countTo: null,
                  suffix: "",
                  display: "10s",
                  desc: "Time to get a clear explanation",
                },
              ].map(({ countTo, suffix, display, desc }, i) => (
                <div
                  key={desc}
                  className="rounded-2xl p-5 card-hover"
                  style={{
                    background:
                      i % 2 === 0
                        ? "rgba(251,226,167,0.05)"
                        : "rgba(243,227,234,0.04)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  <p
                    className="font-bold text-2xl mb-1"
                    style={{ color: i % 2 === 0 ? "#fbe2a7" : "#f3e3ea" }}
                  >
                    {countTo !== null ? (
                      <CountUp value={countTo} suffix={suffix} />
                    ) : (
                      display
                    )}
                  </p>
                  <p
                    className="text-xs leading-snug"
                    style={{ color: "#6b8a9a" }}
                  >
                    {desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="py-24 px-6"
        style={{ background: "#0e2030" }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16" data-reveal>
            <SectionLabel>Simple Process</SectionLabel>
            <h2
              className="font-bold mb-4"
              style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)" }}
            >
              From photo to understanding
              <br />
              in 3 steps
            </h2>
            <p style={{ color: "#a8bec9" }}>
              Works for everyone. No medical knowledge required — completely free.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 relative">
            <div
              data-reveal="line"
              className="hidden sm:block absolute top-10 left-[calc(16.67%+1.5rem)] right-[calc(16.67%+1.5rem)] h-px"
              style={{
                background:
                  "linear-gradient(to right, rgba(251,226,167,0.2), rgba(251,226,167,0.5), rgba(251,226,167,0.2))",
                transformOrigin: "left center",
              }}
            />

            {STEPS.map((step, i) => (
              <div
                key={step.n}
                data-reveal
                data-delay={String(i + 1)}
                className="rounded-2xl p-7 relative card-hover float-card"
                style={{
                  background: "#12242e",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold mb-5"
                  style={{
                    background: "linear-gradient(135deg, #fbe2a7, #f0d090)",
                    color: "#0d1c24",
                  }}
                >
                  {step.n}
                </div>
                <h3 className="font-bold text-lg mb-2">{step.title}</h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "#a8bec9" }}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LANGUAGE MARQUEE */}
      <section
        id="languages"
        className="py-16 overflow-hidden"
        style={{
          background: "#0d1c24",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div className="text-center mb-10 px-6" data-reveal>
          <SectionLabel>11 Languages</SectionLabel>
          <h2
            className="font-bold"
            style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.4rem)" }}
          >
            One app. Every Indian tongue.
          </h2>
          <p className="mt-2 text-sm" style={{ color: "#a8bec9" }}>
            The same medicine, explained clearly — in whichever language your
            family speaks.
          </p>
        </div>

        <div className="overflow-hidden mb-3">
          <div className="marquee-fwd">
            {marqueeItems.map(({ lang, word }, i) => (
              <div
                key={i}
                className="flex-shrink-0 flex flex-col items-center px-5 py-3 rounded-xl mx-1.5"
                style={{
                  background: "rgba(251,226,167,0.06)",
                  border: "1px solid rgba(251,226,167,0.14)",
                  minWidth: 110,
                }}
              >
                <span
                  className="text-xl font-bold"
                  style={{ color: "#fbe2a7" }}
                >
                  {word}
                </span>
                <span
                  className="text-xs mt-0.5"
                  style={{ color: "#6b8a9a" }}
                >
                  {lang}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden">
          <div className="marquee-rev">
            {[...marqueeItems].reverse().map(({ lang, word }, i) => (
              <div
                key={i}
                className="flex-shrink-0 flex flex-col items-center px-5 py-3 rounded-xl mx-1.5"
                style={{
                  background: "rgba(243,227,234,0.05)",
                  border: "1px solid rgba(243,227,234,0.1)",
                  minWidth: 110,
                }}
              >
                <span
                  className="text-xl font-bold"
                  style={{ color: "#f3e3ea" }}
                >
                  {word}
                </span>
                <span
                  className="text-xs mt-0.5"
                  style={{ color: "#6b8a9a" }}
                >
                  {lang}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FREE FEATURES */}
      <section
        id="features"
        className="py-24 px-6"
        style={{ background: "#0e2030" }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12" data-reveal>
            <SectionLabel>Free Features</SectionLabel>
            <h2
              className="font-bold"
              style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)" }}
            >
              Completely free for every Indian family
            </h2>
            <p
              className="mt-3 text-sm sm:text-base max-w-2xl mx-auto"
              style={{ color: "#a8bec9" }}
            >
              Every AI medicine assistance tool on DawaiSathi is 100% free with
              unlimited explanations — no subscriptions, no paywalls, and no
              signup required to try.
            </p>
          </div>

          <div
            data-reveal
            className="rounded-2xl p-6 sm:p-8 mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
            style={{
              background:
                "linear-gradient(135deg, rgba(251,226,167,0.08) 0%, rgba(18,36,46,0.95) 65%)",
              border: "1px solid rgba(251,226,167,0.22)",
            }}
          >
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 bg-emerald-400/10 text-emerald-300 border border-emerald-400/25">
                ₹0 · 100% Free Access
              </div>
              <h3 className="text-xl sm:text-2xl font-bold mb-2">
                All AI medicine tools &amp; pharmacist request workflow included
              </h3>
              <p className="text-sm max-w-2xl" style={{ color: "#a8bec9" }}>
                Use unlimited medicine explanations, photo &amp; prescription
                scanning, follow-up AI chat, and generic comparisons without
                paying or creating an account. Sign in optionally to sync cloud
                history or submit a free pharmacist request when pharmacists are
                online.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs sm:text-sm shrink-0">
              {[
                "Unlimited medicine explanations",
                "All 11 Indian languages",
                "Prescription & strip photo OCR",
                "AI follow-up medicine chat",
                "No signup needed to try",
                "Free pharmacist request flow",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-2"
                  style={{ color: "#f0f8ff" }}
                >
                  <span style={{ color: "#4ade80" }}>✓</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                data-reveal
                data-delay={String(
                  Math.min((i % 3) + Math.floor(i / 3) + 1, 5)
                )}
                className="rounded-2xl p-6 card-hover"
                style={{
                  background: "#12242e",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="font-bold text-base text-accent">{f.title}</h3>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-400/10 text-emerald-300 border border-emerald-400/20">
                    Free
                  </span>
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "#a8bec9" }}
                >
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section
        className="py-28 px-6 text-center relative overflow-hidden"
        style={{
          background:
            "linear-gradient(180deg, #0d1c24 0%, #12242e 50%, #0d1c24 100%)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 40%, rgba(251,226,167,0.08) 0%, transparent 60%)",
          }}
        />
        <div className="relative z-10 max-w-2xl mx-auto" data-reveal="scale">
          <h2
            className="font-bold mb-4"
            style={{ fontSize: "clamp(1.9rem, 4.5vw, 3rem)", color: "#f0f8ff" }}
          >
            Ready to understand your medicine?
          </h2>
          <p
            className="mb-10 text-base leading-relaxed max-w-lg mx-auto"
            style={{ color: "#a8bec9" }}
          >
            Join Indian families who now understand their prescriptions clearly
            — completely free, in their own language.
          </p>
          <button
            type="button"
            onClick={() => onEnter({ language: selectedLang })}
            className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl font-bold text-xl transition-all active:scale-95"
            style={{
              background: "linear-gradient(135deg, #fbe2a7 0%, #f0d090 100%)",
              color: "#0d1c24",
              boxShadow:
                "0 0 60px rgba(251,226,167,0.35), 0 8px 32px rgba(0,0,0,0.4)",
            }}
          >
            <span>Explain My Medicine</span>
            <span style={{ opacity: 0.6 }}>→</span>
          </button>
          <p className="mt-4 text-xs" style={{ color: "#6b8a9a" }}>
            Free, unlimited explanations · No signup required · Works instantly
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        className="px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4"
        style={{
          background: "#090f14",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <span className="font-semibold text-sm">DawaiSathi</span>
          <span className="text-xs" style={{ color: "#4a6a7a" }}>
            — Medicine Companion
          </span>
        </div>

        <div
          className="text-xs text-center space-y-1.5"
          style={{ color: "#4a6a7a" }}
        >
          <p>
            For information only — not medical advice. Always consult your
            doctor.
          </p>
          <p>
            <a href="/privacy" className="hover:opacity-80 transition-opacity">
              Privacy
            </a>
            {" · "}
            <a href="/terms" className="hover:opacity-80 transition-opacity">
              Terms
            </a>
            {" · "}
            <a
              href="/disclaimer"
              className="hover:opacity-80 transition-opacity"
            >
              Disclaimer
            </a>
            {" · "}
            <a href="/history" className="hover:opacity-80 transition-opacity">
              History
            </a>
            {" · "}
            <a
              href="/pharmacist"
              className="hover:opacity-80 transition-opacity"
            >
              Pharmacist Portal
            </a>
          </p>
        </div>

        <p className="text-xs" style={{ color: "#4a6a7a" }}>
          Made for India
        </p>
      </footer>

      {/* GET STARTED 4-OPTION MENU MODAL */}
      {showGetStartedModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setShowGetStartedModal(false)}
        >
          <div
            className="relative w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl border border-border bg-surface text-text-primary p-6 sm:p-8 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-text-primary">
                  {t.getStartedModal.title}
                </h3>
                <p className="text-xs sm:text-sm text-text-secondary mt-1">
                  {t.getStartedModal.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGetStartedModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-text-secondary hover:text-text-primary bg-surface-2 border border-border hover:bg-surface-3 transition-colors text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              {/* Option 1: Explain My Medicine */}
              <button
                type="button"
                onClick={() => {
                  setShowGetStartedModal(false);
                  onEnter({ tab: "explain", language: selectedLang });
                }}
                className="text-left p-4 rounded-2xl border border-border bg-surface-2 hover:bg-surface-3 hover:border-accent/50 transition-all card-hover group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-blue-500/15 border border-blue-500/30 text-blue-500 mb-3">
                  💊
                </div>
                <h4 className="font-bold text-sm text-text-primary group-hover:text-accent transition-colors flex items-center justify-between">
                  <span>{t.getStartedModal.explainTitle}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </h4>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {t.getStartedModal.explainDesc}
                </p>
              </button>

              {/* Option 2: Scan Prescription */}
              <button
                type="button"
                onClick={() => {
                  setShowGetStartedModal(false);
                  onEnter({ tab: "prescription", language: selectedLang });
                }}
                className="text-left p-4 rounded-2xl border border-border bg-surface-2 hover:bg-surface-3 hover:border-emerald-500/50 transition-all card-hover group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 mb-3">
                  📸
                </div>
                <h4 className="font-bold text-sm text-text-primary group-hover:text-emerald-400 transition-colors flex items-center justify-between">
                  <span>{t.getStartedModal.prescriptionTitle}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </h4>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {t.getStartedModal.prescriptionDesc}
                </p>
              </button>

              {/* Option 3: Jan Aushadhi Prices */}
              <button
                type="button"
                onClick={() => {
                  setShowGetStartedModal(false);
                  onEnter({ tab: "generics", language: selectedLang });
                }}
                className="text-left p-4 rounded-2xl border border-border bg-surface-2 hover:bg-surface-3 hover:border-amber-500/50 transition-all card-hover group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-amber-500/15 border border-amber-500/30 text-amber-500 mb-3">
                  💰
                </div>
                <h4 className="font-bold text-sm text-text-primary group-hover:text-amber-400 transition-colors flex items-center justify-between">
                  <span>{t.getStartedModal.genericsTitle}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </h4>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {t.getStartedModal.genericsDesc}
                </p>
              </button>

              {/* Option 4: Nearby Healthcare */}
              <button
                type="button"
                onClick={() => {
                  setShowGetStartedModal(false);
                  onEnter({ tab: "nearby", language: selectedLang });
                }}
                className="text-left p-4 rounded-2xl border border-border bg-surface-2 hover:bg-surface-3 hover:border-purple-500/50 transition-all card-hover group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-purple-500/15 border border-purple-500/30 text-purple-500 mb-3">
                  🏥
                </div>
                <h4 className="font-bold text-sm text-text-primary group-hover:text-purple-400 transition-colors flex items-center justify-between">
                  <span>{t.getStartedModal.nearbyTitle}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                </h4>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {t.getStartedModal.nearbyDesc}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {showAuth && (
        <AuthModal
          onClose={() => {
            setShowAuth(false);
            setAuthError("");
          }}
          onSuccess={() => setShowAuth(false)}
          initialError={authError}
        />
      )}

      <WalkthroughModal
        isOpen={showTour}
        onClose={() => setShowTour(false)}
        onComplete={() => onEnter({ tab: "explain" })}
        language={siteLang}
      />
    </div>
  );
}
