"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import ExplanationCard from "@/components/ExplanationCard";
import HistoryList from "@/components/HistoryList";
import {
  clearGuestHistory,
  deleteGuestHistoryItem,
  getGuestHistory,
} from "@/lib/guest-history";
import { LANGUAGE_LABELS, type Explanation, type Language } from "@/types";

export default function HistoryPage() {
  const router = useRouter();
  const { user, authLoading } = useAuth();
  const [explanations, setExplanations] = useState<Explanation[]>([]);
  const [selected, setSelected] = useState<Explanation | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState<string>("all");
  const [error, setError] = useState("");

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/history", { cache: "no-store" });
      if (res.status === 401) {
        setIsGuest(true);
        setExplanations(getGuestHistory());
        return;
      }
      if (!res.ok) {
        setError("Failed to load history");
        return;
      }
      const data = await res.json();
      setIsGuest(false);
      setExplanations(data.explanations || []);
    } catch {
      setIsGuest(true);
      setExplanations(getGuestHistory());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.replace("/?next=/history");
        return;
      }
      fetchHistory();
    }
  }, [authLoading, user, fetchHistory, router]);

  const handleDelete = async (id: string) => {
    if (isGuest) {
      const next = deleteGuestHistoryItem(id);
      setExplanations(next);
      if (selected?.id === id) setSelected(null);
      return;
    }
    try {
      const res = await fetch(`/api/history?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setExplanations((prev) => prev.filter((e) => e.id !== id));
        if (selected?.id === id) setSelected(null);
      }
    } catch {
      // ignore
    }
  };

  const handleClearAll = async () => {
    if (isGuest) {
      clearGuestHistory();
      setExplanations([]);
      setSelected(null);
      return;
    }
    try {
      const res = await fetch("/api/history?all=true", { method: "DELETE" });
      if (res.ok) {
        setExplanations([]);
        setSelected(null);
      }
    } catch {
      // ignore
    }
  };

  const availableLanguages = Array.from(
    new Set(explanations.map((e) => e.language))
  );

  const filtered = explanations.filter((e) => {
    const matchesSearch =
      !search.trim() ||
      e.medicine_name.toLowerCase().includes(search.toLowerCase()) ||
      e.explanation_text.toLowerCase().includes(search.toLowerCase());
    const matchesLang = langFilter === "all" || e.language === langFilter;
    return matchesSearch && matchesLang;
  });

  if (authLoading || !user) {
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
        <p className="text-text-secondary text-xs mt-3">Loading history...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 app-header border-b border-border/60">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="text-muted hover:text-text-primary transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-2"
              aria-label="Back to home"
            >
              ←
            </button>
            <div>
              <h1 className="text-text-primary font-bold text-base">
                Medicine History
              </h1>
              <p className="text-muted text-xs">
                पिछली दवाइयाँ ·{" "}
                {isGuest ? "Saved on this device" : "Synced to your account"}
              </p>
            </div>
          </div>

          {explanations.length > 0 && !selected && (
            <button
              type="button"
              onClick={handleClearAll}
              className="text-xs text-muted hover:text-danger transition-colors px-2.5 py-1 rounded-lg border border-border/60"
            >
              Clear all
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        {isGuest && !loading && (
          <div
            className="mb-4 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs"
            style={{
              background: "rgba(251,226,167,0.06)",
              border: "1px solid rgba(251,226,167,0.2)",
              color: "#d4c391",
            }}
          >
            <span>
              Showing explanations saved in this browser. Sign in to sync across devices.
            </span>
            <button
              type="button"
              onClick={() => router.push("/?auth=required")}
              className="shrink-0 font-semibold text-accent hover:underline"
            >
              Sign in
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-surface border border-border rounded-2xl h-20 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-10">
            <p className="text-danger text-sm">{error}</p>
            <button
              type="button"
              onClick={fetchHistory}
              className="text-accent text-sm mt-2 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : selected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="flex items-center gap-1.5 text-muted hover:text-text-primary transition-colors text-sm"
              >
                ← Back to history
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/?tab=explain&medicine=${encodeURIComponent(
                        selected.medicine_name
                      )}&lang=${encodeURIComponent(selected.language)}`
                    )
                  }
                  className="text-xs px-3 py-1.5 rounded-lg font-medium"
                  style={{
                    background: "rgba(251,226,167,0.12)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.25)",
                  }}
                >
                  Explain again →
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(selected.id)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-border text-muted hover:text-danger"
                >
                  Delete
                </button>
              </div>
            </div>
            <div className="bg-surface border border-border rounded-2xl p-5">
              <ExplanationCard
                medicineName={selected.medicine_name}
                explanation={selected.explanation_text}
                language={selected.language as Language}
                isStreaming={false}
              />
            </div>
            <p className="text-muted text-xs text-center">
              Saved on{" "}
              {new Date(selected.created_at).toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {explanations.length > 0 && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter saved medicines..."
                  className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-sm text-text-primary placeholder:text-muted/60 outline-none focus:border-accent/50"
                />
                {availableLanguages.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLangFilter("all")}
                      className="text-xs px-3 py-1 rounded-full border transition-all"
                      style={
                        langFilter === "all"
                          ? {
                              background: "rgba(251,226,167,0.14)",
                              borderColor: "rgba(251,226,167,0.4)",
                              color: "#fbe2a7",
                            }
                          : {
                              borderColor: "rgba(255,255,255,0.08)",
                              color: "#8ba6b5",
                            }
                      }
                    >
                      All ({explanations.length})
                    </button>
                    {availableLanguages.map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setLangFilter(lang)}
                        className="text-xs px-3 py-1 rounded-full border transition-all"
                        style={
                          langFilter === lang
                            ? {
                                background: "rgba(251,226,167,0.14)",
                                borderColor: "rgba(251,226,167,0.4)",
                                color: "#fbe2a7",
                              }
                            : {
                                borderColor: "rgba(255,255,255,0.08)",
                                color: "#8ba6b5",
                              }
                        }
                      >
                        {LANGUAGE_LABELS[lang as Language] || lang}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <HistoryList
              explanations={filtered}
              onSelect={setSelected}
              onDelete={handleDelete}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-border py-4 px-4 text-center">
        <p className="text-muted text-xs">
          ⚕ For information only — not medical advice
        </p>
      </footer>
    </div>
  );
}
