"use client";

import { useTheme } from "./ThemeProvider";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export default function ThemeToggle({
  className = "",
  showLabel = false,
}: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Bright Theme" : "Switch to Dark Theme"}
      title={isDark ? "Switch to Bright Theme" : "Switch to Dark Theme"}
      className={`relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border transition-all duration-300 text-xs font-medium cursor-pointer shadow-sm select-none ${
        isDark
          ? "bg-slate-800/80 hover:bg-slate-700/80 border-slate-700 text-amber-200"
          : "bg-amber-50/90 hover:bg-amber-100/90 border-amber-200/80 text-amber-800"
      } ${className}`}
    >
      <span className="text-sm leading-none transition-transform duration-300 hover:rotate-12">
        {isDark ? "🌙" : "☀️"}
      </span>
      {showLabel && (
        <span className="font-medium text-[11px] hidden xs:inline">
          {isDark ? "Dark" : "Bright"}
        </span>
      )}
    </button>
  );
}
