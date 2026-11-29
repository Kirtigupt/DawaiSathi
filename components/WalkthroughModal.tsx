"use client";

import { useState, useEffect } from "react";

interface WalkthroughStep {
  badge: string;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  tips: string[];
  color: string;
}

const STEPS: WalkthroughStep[] = [
  {
    badge: "Step 1 · Search & Explain",
    emoji: "💊",
    title: "Search Any Medicine in Simple Words",
    subtitle: "No scary medical jargon",
    description:
      "Type any Indian medicine name (e.g., Dolo 650, Augmentin, Metformin) or snap a photo of the blister strip. DawaiSathi explains its main purpose, when to take it, and how it works in everyday words.",
    tips: [
      "Works with brand names, generic salts, or packaging photos",
      "Gives clear before/after food timing and dosage guidelines",
      "Highlights common side effects and safety precautions",
    ],
    color: "#3b82f6",
  },
  {
    badge: "Step 2 · 11 Indian Languages",
    emoji: "🗣️",
    title: "Explanations in Your Mother Tongue",
    subtitle: "Hindi, Tamil, Telugu, Kannada, Bengali & more",
    description:
      "Medicine information should be accessible to everyone in your family. Switch between 11 Indian languages with a single tap, with text tailored to cultural context.",
    tips: [
      "Available in हिंदी, தமிழ், తెలుగు, ಕನ್ನಡ, বাংলা, मराठी and more",
      "Listen to spoken audio explanations with one click",
      "Easily share explanations with parents or family elders",
    ],
    color: "#8b5cf6",
  },
  {
    badge: "Step 3 · Smart Scanner",
    emoji: "📸",
    title: "Scan Prescriptions & Packaging",
    subtitle: "Turn difficult doctor handwriting into clear lists",
    description:
      "Take a clear photo of your doctor's prescription slip. DawaiSathi extracts the medicine names, timings, and schedules, turning handwriting into an easy-to-follow medicine guide.",
    tips: [
      "Supports mobile camera capture and gallery uploads",
      "Extracts multiple medicines in one go",
      "Always consult your doctor before modifying prescriptions",
    ],
    color: "#06b6d4",
  },
  {
    badge: "Step 4 · Jan Aushadhi Savings",
    emoji: "💰",
    title: "Save 50% to 80% on Generic Medicines",
    subtitle: "High quality, affordable Pradhan Mantri Jan Aushadhi medicines",
    description:
      "Every expensive branded medicine has an equivalent generic alternative. Check government-verified Jan Aushadhi prices and see how much your household can save every month.",
    tips: [
      "Exact same active ingredients and WHO-GMP safety standards",
      "Direct price comparisons with popular branded tablets",
      "Instant lookup by brand name or active generic formula",
    ],
    color: "#10b981",
  },
  {
    badge: "Step 5 · Care & Support",
    emoji: "👨‍⚕️",
    title: "Nearby Pharmacies & Pharmacist Help",
    subtitle: "Verified support when you need peace of mind",
    description:
      "Find nearby Jan Aushadhi Kendras, pharmacies, and clinics with one tap. Plus, request a free callback from a certified pharmacist whenever you need clarification.",
    tips: [
      "Locate nearby Jan Aushadhi stores on Google Maps",
      "Free 1-on-1 pharmacist callbacks for medication questions",
      "100% confidential and safe for you and your family",
    ],
    color: "#f59e0b",
  },
];

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export default function WalkthroughModal({
  isOpen,
  onClose,
  onComplete,
}: WalkthroughModalProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        setCurrentStep((prev) => Math.min(STEPS.length - 1, prev + 1));
      }
      if (e.key === "ArrowLeft") {
        setCurrentStep((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const step = STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      if (onComplete) onComplete();
      onClose();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border text-text-primary rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-slide-up relative flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <span className="text-xl">✨</span>
            <span className="font-bold text-sm tracking-wide text-text-primary">
              Welcome to DawaiSathi
            </span>
            <span className="text-xs text-muted">· Quick Guide</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-text-primary hover:bg-surface-2 transition-colors text-sm"
            aria-label="Close walkthrough"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="px-6 py-6 overflow-y-auto space-y-5">
          {/* Badge & Step Indicator */}
          <div className="flex items-center justify-between">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide"
              style={{
                backgroundColor: `${step.color}18`,
                color: step.color,
                border: `1px solid ${step.color}35`,
              }}
            >
              <span>{step.badge}</span>
            </span>
            <span className="text-xs text-muted font-medium">
              {currentStep + 1} of {STEPS.length}
            </span>
          </div>

          {/* Emoji Illustration & Title */}
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-sm transition-transform duration-300 hover:scale-105"
              style={{
                backgroundColor: `${step.color}15`,
                border: `1px solid ${step.color}30`,
              }}
            >
              {step.emoji}
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-text-primary leading-tight">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-text-secondary mt-1 font-medium">
                {step.subtitle}
              </p>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed text-text-secondary bg-surface-2/60 border border-border/80 rounded-2xl p-4">
            {step.description}
          </p>

          {/* Highlights / Tips */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-semibold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
              <span>💡</span> Key Highlights
            </div>
            <div className="space-y-1.5">
              {step.tips.map((tip, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-text-secondary"
                >
                  <span className="text-emerald-500 font-bold shrink-0 mt-0.5">
                    ✓
                  </span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer with Step Dots and Navigation */}
        <div className="px-6 py-4 bg-surface-2/40 border-t border-border flex items-center justify-between gap-3">
          {/* Step Dots */}
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrentStep(i)}
                aria-label={`Go to step ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === currentStep
                    ? "w-6 bg-accent"
                    : "w-2 bg-muted/40 hover:bg-muted/70"
                }`}
              />
            ))}
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={handlePrev}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors border border-border"
              >
                Back
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-accent text-slate-900 hover:opacity-90 active:scale-95 transition-all shadow-md flex items-center gap-1.5"
            >
              <span>{isLast ? "Start Exploring 🚀" : "Next"}</span>
              {!isLast && <span>→</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
