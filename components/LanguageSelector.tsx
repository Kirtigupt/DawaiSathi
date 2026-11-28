"use client";

import { Language, LANGUAGE_ENGLISH_NAMES, LANGUAGE_LABELS } from "@/types";

interface LanguageSelectorProps {
  selected: Language;
  onChange: (lang: Language) => void;
  disabled?: boolean;
}

const LANGUAGES: Language[] = [
  "hindi",
  "english",
  "bengali",
  "gujarati",
  "kannada",
  "malayalam",
  "marathi",
  "odia",
  "punjabi",
  "tamil",
  "telugu",
];

export default function LanguageSelector({
  selected,
  onChange,
  disabled,
}: LanguageSelectorProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <label className="text-text-secondary text-xs sm:text-sm font-medium">
          भाषा चुनें / Select Language
        </label>
        <span className="text-[11px] text-muted">
          {LANGUAGE_ENGLISH_NAMES[selected]}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {LANGUAGES.map((lang) => {
          const isSelected = selected === lang;
          return (
            <button
              key={lang}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onChange(lang)}
              disabled={disabled}
              className={`
                py-2.5 px-3 rounded-xl text-sm font-medium transition-all border flex flex-col items-center justify-center gap-0.5
                ${
                  isSelected
                    ? "bg-accent text-background border-accent shadow-[0_0_16px_rgba(251,226,167,0.28)] scale-[1.01]"
                    : "bg-surface-2/80 text-text-secondary border-border/80 hover:border-accent/40 hover:text-text-primary hover:bg-surface-2"
                }
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            >
              <span className="leading-tight font-semibold">
                {LANGUAGE_LABELS[lang]}
              </span>
              {lang !== "english" && (
                <span
                  className={`text-[10px] leading-none ${
                    isSelected ? "text-background/75" : "text-muted"
                  }`}
                >
                  {LANGUAGE_ENGLISH_NAMES[lang]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
