"use client";

import { useState, useEffect } from "react";
import type { SiteLanguage } from "@/lib/ui-translations";
import { UI_TRANSLATIONS } from "@/lib/ui-translations";

interface WalkthroughStep {
  badge: string;
  emoji: string;
  title: string;
  subtitle: string;
  description: string;
  tips: string[];
  color: string;
}

const STEPS_EN: WalkthroughStep[] = [
  {
    badge: "Step 1 · Search & Explain",
    emoji: "💊",
    title: "Search & Understand Any Medicine",
    subtitle: "No scary medical jargon",
    description:
      "Type any medicine name (e.g., Lenol ER, Dolo 650, Augmentin, Metformin) or snap a photo of the packet. DawaiSathi accurately explains what it is, what it treats, how it works, and how to take it.",
    tips: [
      "Works with brand names, generic active salts, or packaging photos",
      "Explains exact mechanism of action and bodily relief",
      "Highlights food timing, common side effects, and critical precautions",
    ],
    color: "#3b82f6",
  },
  {
    badge: "Step 2 · 11 Indian Languages",
    emoji: "🗣️",
    title: "Explanations in Your Everyday Language",
    subtitle: "Hindi, English, Tamil, Telugu, Kannada, Bengali & more",
    description:
      "Medicine information should be accessible to everyone in your family. Switch between English, Hindi, and 9 other Indian languages with a single tap.",
    tips: [
      "Available in हिंदी, English, தமிழ், తెలుగు, ಕನ್ನಡ, বাংলা, मराठी and more",
      "Bilingual interface allows comfortable reading for everyone",
      "Easily share clear explanations with parents and family elders",
    ],
    color: "#8b5cf6",
  },
  {
    badge: "Step 3 · Smart Scanner",
    emoji: "📸",
    title: "Scan Doctor Prescriptions",
    subtitle: "Turn difficult doctor handwriting into clear medicine guides",
    description:
      "Take a clear photo of your doctor's prescription slip. DawaiSathi extracts all medicine names, timings, and dosages, turning handwriting into an easy-to-follow guide.",
    tips: [
      "Supports mobile camera capture and gallery uploads",
      "Extracts multiple medicines in a single scan",
      "Always consult your doctor before modifying prescriptions",
    ],
    color: "#06b6d4",
  },
  {
    badge: "Step 4 · Jan Aushadhi Savings",
    emoji: "💰",
    title: "Save 50% to 80% with Jan Aushadhi Generics",
    subtitle: "High quality, affordable Pradhan Mantri Jan Aushadhi medicines",
    description:
      "Identify the true active ingredients of your brand-name medicine and find verified PMBJP government generic equivalents with official MRP prices.",
    tips: [
      "Exact same active chemical salt and WHO-GMP safety standards",
      "Direct price comparisons with expensive branded tablets",
      "Strict verification ensures only true salt & strength equivalents appear",
    ],
    color: "#10b981",
  },
  {
    badge: "Step 5 · Care & Support",
    emoji: "👨‍⚕️",
    title: "Nearby Healthcare & Pharmacist Support",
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

const STEPS_HI: WalkthroughStep[] = [
  {
    badge: "चरण 1 · दवा समझें",
    emoji: "💊",
    title: "किसी भी दवाई को सरल शब्दों में समझें",
    subtitle: "बिना किसी कठिन मेडिकल भाषा के",
    description:
      "किसी भी दवा का नाम (जैसे Lenol ER, Dolo 650, Augmentin, Metformin) टाइप करें या पैकेट की फोटो खींचें। दवाई साथी स्पष्ट बताएगा कि दवा क्या है, किस बीमारी में काम आती है और कैसे असर करती है।",
    tips: [
      "ब्रांड का नाम, जेनेरिक सॉल्ट या फोटो तीनों से काम करता है",
      "दवा शरीर में कैसे काम करती है और क्या राहत देती है, समझें",
      "खाने से पहले या बाद का सही समय और सावधानियां जानें",
    ],
    color: "#3b82f6",
  },
  {
    badge: "चरण 2 · भारतीय भाषाएं",
    emoji: "🗣️",
    title: "अपनी रोज़मर्रा की भाषा में जानकारी",
    subtitle: "हिंदी, अंग्रेजी, तमिल, तेलुगु, बंगाली, मराठी आदि",
    description:
      "दवा की जानकारी परिवार के हर सदस्य के लिए सुलभ होनी चाहिए। एक ही क्लिक में अपनी पसंदीदा भाषा चुनें और सरल शब्दों में समझें।",
    tips: [
      "हिंदी, अंग्रेजी और 9 अन्य प्रमुख भारतीय भाषाओं में उपलब्ध",
      "द्विभाषी (Bilingual) सुविधा से पढ़ना और समझना बेहद आसान",
      "माता-पिता और बुजुर्गों के साथ आसानी से साझा करें",
    ],
    color: "#8b5cf6",
  },
  {
    badge: "चरण 3 · पर्चा स्कैनर",
    emoji: "📸",
    title: "डॉक्टर का पर्चा स्कैन करें",
    subtitle: "कठिन लिखावट को आसान और स्पष्ट सूची में बदलें",
    description:
      "डॉक्टर के पर्चे की साफ फोटो खींचें। दवाई साथी सभी दवाओं के नाम, खुराक और खाने का समय पहचानकर आसान भाषा में समझा देगा।",
    tips: [
      "मोबाइल कैमरे से फोटो खींचें या गैलरी से अपलोड करें",
      "एक ही बार में पर्चे की सभी दवाएं निकालें",
      "दवा बदलने से पहले हमेशा अपने डॉक्टर से परामर्श लें",
    ],
    color: "#06b6d4",
  },
  {
    badge: "चरण 4 · जन औषधि बचत",
    emoji: "💰",
    title: "जन औषधि जेनेरिक दवाओं से 80% तक बचत",
    subtitle: "विश्वसनीय और सस्ती प्रधानमंत्री जन औषधि दवाएं",
    description:
      "अपनी ब्रांडेड दवा का सही सॉल्ट जानें और उसके समान सरकारी जन औषधि जेनेरिक विकल्प खोजकर दवाओं के खर्च में भारी बचत करें।",
    tips: [
      "ब्रांडेड दवा जैसा ही समान फॉर्मूला और उच्च गुणवत्ता",
      "महंगी ब्रांडेड दवाओं से सरकारी दर की सीधी तुलना",
      "सत्यापित सॉल्ट और स्ट्रेंथ वाले ही सही विकल्प दिखाए जाते हैं",
    ],
    color: "#10b981",
  },
  {
    badge: "चरण 5 · स्वास्थ्य सहायता",
    emoji: "👨‍⚕️",
    title: "नज़दीकी मेडिकल स्टोर व फार्मासिस्ट",
    subtitle: "आपकी सेहत और सुरक्षा के लिए हर समय तैयार",
    description:
      "नक्शे पर अपने आस-पास के जन औषधि केंद्र और मेडिकल स्टोर खोजें। साथ ही किसी भी सवाल के लिए मुफ्त फार्मासिस्ट सहायता पाएं।",
    tips: [
      "Google Maps पर नज़दीकी जन औषधि केंद्र खोजें",
      "दवा से जुड़े सवालों के लिए प्रमाणित फार्मासिस्ट से मदद",
      "आपके और आपके परिवार के लिए पूरी तरह सुरक्षित व मुफ्त",
    ],
    color: "#f59e0b",
  },
];

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: () => void;
  language?: SiteLanguage;
}

export default function WalkthroughModal({
  isOpen,
  onClose,
  onComplete,
  language = "english",
}: WalkthroughModalProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = language === "hindi" ? STEPS_HI : STEPS_EN;
  const t = UI_TRANSLATIONS[language]?.tour || UI_TRANSLATIONS.english.tour;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") {
        setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1));
      }
      if (e.key === "ArrowLeft") {
        setCurrentStep((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, steps.length]);

  if (!isOpen) return null;

  const step = steps[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === steps.length - 1;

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
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl border border-border bg-surface text-text-primary animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Gradient Bar */}
        <div
          className="h-1.5 w-full transition-all duration-500"
          style={{
            background: `linear-gradient(90deg, ${step.color}, #f59e0b, #10b981)`,
          }}
        />

        {/* Header with Step Badge and Skip */}
        <div className="flex items-center justify-between px-6 pt-5 pb-2">
          <span
            className="text-xs font-semibold px-3 py-1 rounded-full border transition-all"
            style={{
              borderColor: `${step.color}50`,
              backgroundColor: `${step.color}15`,
              color: step.color,
            }}
          >
            {step.badge}
          </span>

          <button
            type="button"
            onClick={() => {
              if (onComplete) onComplete();
              onClose();
            }}
            className="text-xs font-medium text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg hover:bg-surface-2 transition-colors cursor-pointer"
          >
            {t.skip}
          </button>
        </div>

        {/* Step Body */}
        <div className="px-6 py-4 space-y-4">
          <div className="flex items-start gap-3.5">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm border"
              style={{
                backgroundColor: `${step.color}15`,
                borderColor: `${step.color}30`,
              }}
            >
              {step.emoji}
            </div>
            <div>
              <h3 className="text-lg font-bold text-text-primary leading-snug">
                {step.title}
              </h3>
              <p className="text-xs text-text-secondary mt-0.5 font-medium">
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
              <span>💡</span> {language === "hindi" ? "मुख्य विशेषताएं" : "Key Highlights"}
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
            {steps.map((_, i) => (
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
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-surface-2 transition-colors border border-border cursor-pointer"
              >
                {t.back}
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-accent text-slate-900 hover:opacity-90 active:scale-95 transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isLast ? t.finish : t.next}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
