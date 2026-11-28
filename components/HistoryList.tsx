"use client";

import { Explanation, LANGUAGE_LABELS, Language } from "@/types";

interface HistoryListProps {
  explanations: Explanation[];
  onSelect: (exp: Explanation) => void;
  onDelete?: (id: string) => void;
}

export default function HistoryList({
  explanations,
  onSelect,
  onDelete,
}: HistoryListProps) {
  if (explanations.length === 0) {
    return (
      <div className="text-center py-14 app-card">
        <div className="flex justify-center mb-3">
          <svg
            width="38"
            height="38"
            viewBox="0 0 24 24"
            fill="none"
            stroke="rgba(251,226,167,0.45)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m10.5 20.5-8-8a5 5 0 1 1 7-7l8 8a5 5 0 1 1-7 7Z" />
            <path d="m8.5 8.5 7 7" />
          </svg>
        </div>
        <p className="text-text-primary font-medium">No explanations yet</p>
        <p className="text-muted text-sm mt-1">
          Search for a medicine or scan a prescription to save your first explanation
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {explanations.map((exp) => (
        <div
          key={exp.id}
          className="w-full bg-surface border border-border hover:border-accent/35 rounded-2xl p-4 transition-all flex items-start justify-between gap-3 group"
        >
          <button
            type="button"
            onClick={() => onSelect(exp)}
            className="flex-1 text-left min-w-0"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-accent font-semibold text-sm truncate">
                {exp.medicine_name}
              </span>
              <span className="text-muted text-[11px] shrink-0 bg-surface-2 px-2 py-0.5 rounded-full border border-border/60">
                {LANGUAGE_LABELS[exp.language as Language] || exp.language}
              </span>
            </div>
            <p className="text-text-secondary text-xs mt-1.5 line-clamp-2 leading-relaxed">
              {exp.explanation_text.replace(/\*\*/g, "")}
            </p>
          </button>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className="text-muted text-[11px]">
              {new Date(exp.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </span>
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(exp.id)}
                aria-label={`Delete ${exp.medicine_name}`}
                className="text-[11px] text-muted/70 hover:text-danger transition-colors px-1.5 py-0.5 rounded"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
