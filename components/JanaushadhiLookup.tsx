"use client";

import { useState, useEffect } from "react";
import type { SiteLanguage } from "@/lib/ui-translations";
import { UI_TRANSLATIONS } from "@/lib/ui-translations";

interface JanaushadhiAlternative {
  drug_code: string;
  generic_name: string;
  unit_size: string;
  mrp: number;
}

interface EstimatedSavings {
  typicalBrandedPrice: number;
  typicalPack?: string;
  savingsAmount: number;
  savingsPercent: number;
  brandedBrandName?: string;
}

interface GenericResult {
  sr_no: number;
  drug_code: string;
  generic_name: string;
  unit_size: string;
  mrp: number;
  score: number;
  matchedBrand?: string | null;
  genericEquivalent?: string | null;
  estimatedSavings?: EstimatedSavings | null;
  alternatives?: JanaushadhiAlternative[];
}

const POPULAR_QUERIES = [
  "Dolo",
  "Paracetamol",
  "Metformin",
  "Pantoprazole",
  "Amoxicillin",
  "Atorvastatin",
  "Azithromycin",
  "Cetirizine",
];

export default function JanaushadhiLookup({
  onExplainMedicine,
  siteLanguage = "english",
}: {
  onExplainMedicine: (name: string) => void;
  siteLanguage?: SiteLanguage;
}) {
  const t = UI_TRANSLATIONS[siteLanguage || "english"].janAushadhi;
  const isHindi = siteLanguage === "hindi";
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GenericResult[]>([]);
  const [totalProducts, setTotalProducts] = useState(2439);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchedBrand, setMatchedBrand] = useState<string | null>(null);
  const [genericEquivalent, setGenericEquivalent] = useState<string | null>(null);
  const [didYouMean, setDidYouMean] = useState<string | null>(null);
  const [overallSavings, setOverallSavings] = useState<EstimatedSavings | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [expandedAlternatives, setExpandedAlternatives] = useState<Record<string, boolean>>({});

  const toggleAlternatives = (code: string) => {
    setExpandedAlternatives((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(
          `/api/janaushadhi?q=${encodeURIComponent(query)}&limit=18`,
          { signal: controller.signal }
        );
        if (!res.ok) throw new Error("Failed to search medicines");
        const data = await res.json();
        setResults(data.results || []);
        if (data.totalProducts) setTotalProducts(data.totalProducts);
        setMatchedBrand(data.matchedBrand || null);
        setGenericEquivalent(data.genericEquivalent || null);
        setDidYouMean(data.didYouMean || null);
        setOverallSavings(data.estimatedSavings || null);
        setSuggestions(data.suggestions || []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Could not load Jan Aushadhi catalog.");
        }
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="flex-1 flex flex-col py-6 px-4 max-w-4xl mx-auto w-full gap-5 app-section">
      <div className="app-card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-text-primary">
              {t.title}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              {isHindi
                ? `${totalProducts.toLocaleString("en-IN")} आधिकारिक पीएमबीजेपी सरकारी जेनेरिक दवाएं और सरकारी दरें`
                : `Search ${totalProducts.toLocaleString("en-IN")} official PMBJP government generic medicines & MRPs`}
            </p>
          </div>
          <span
            className="text-[11px] font-medium px-2.5 py-1 rounded-full w-fit"
            style={{
              background: "rgba(74,222,128,0.1)",
              color: "#4ade80",
              border: "1px solid rgba(74,222,128,0.22)",
            }}
          >
            {t.badge}
          </span>
        </div>

        {/* Search box */}
        <div className="flex items-center gap-2 bg-surface-2/80 border border-border rounded-xl px-3.5 py-2.5 focus-within:border-accent/50 transition-colors">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#6b8a9a"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-muted/60 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-muted hover:text-text-primary px-1.5"
            >
              {isHindi ? "साफ़ करें" : "Clear"}
            </button>
          )}
        </div>

        {/* Brand match & Savings banner */}
        {matchedBrand && genericEquivalent && results.length > 0 && (
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs mt-3 transition-all text-emerald-800 dark:text-emerald-300"
            style={{
              background: "rgba(74,222,128,0.08)",
              border: "1px solid rgba(74,222,128,0.22)",
            }}
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">💡</span>
              <span>
                {t.brandMatched} <strong className="text-text-primary">{matchedBrand}</strong> → {t.showingEquivalent} <strong className="text-emerald-700 dark:text-emerald-300">{genericEquivalent}</strong>
              </span>
            </div>
            {overallSavings && (
              <span
                className="text-[11px] px-2.5 py-1 rounded-lg font-semibold shrink-0"
                style={{
                  background: "rgba(74,222,128,0.15)",
                  color: "#4ade80",
                  border: "1px solid rgba(74,222,128,0.3)",
                }}
              >
                {isHindi
                  ? `~${overallSavings.savingsPercent}% बचत (₹${overallSavings.savingsAmount.toFixed(2)} बचाएं)`
                  : `Save ~${overallSavings.savingsPercent}% (Save ₹${overallSavings.savingsAmount.toFixed(2)})`}
              </span>
            )}
          </div>
        )}

        {/* Did You Mean banner */}
        {didYouMean && query.trim().toLowerCase() !== didYouMean.toLowerCase() && (
          <div
            className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-xs mt-3 transition-all"
            style={{
              background: "rgba(251,226,167,0.08)",
              border: "1px solid rgba(251,226,167,0.25)",
              color: "#fbe2a7",
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm">✨</span>
              <span className="truncate">
                {results.length > 0 ? (
                  <>Showing results for <strong className="underline cursor-pointer" onClick={() => setQuery(didYouMean)}>{didYouMean}</strong> (interpreted from &ldquo;{query}&rdquo;)</>
                ) : (
                  <>Did you mean: <strong className="underline cursor-pointer" onClick={() => setQuery(didYouMean)}>{didYouMean}</strong>?</>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setQuery(didYouMean)}
              className="text-[11px] font-bold px-3 py-1 rounded-lg shrink-0 transition-all hover:opacity-90"
              style={{
                background: "var(--accent)",
                color: "var(--background)",
              }}
            >
              Search &ldquo;{didYouMean}&rdquo;
            </button>
          </div>
        )}

        {/* Quick filter chips */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {POPULAR_QUERIES.map((med) => (
            <button
              key={med}
              type="button"
              onClick={() => setQuery(med)}
              className="text-xs px-3 py-1 rounded-full border transition-all"
              style={
                query.toLowerCase() === med.toLowerCase()
                  ? {
                      background: "var(--accent-glow)",
                      borderColor: "var(--accent)",
                      color: "var(--accent)",
                    }
                  : {
                      background: "var(--surface-2)",
                      borderColor: "var(--border)",
                      color: "var(--text-secondary)",
                    }
              }
            >
              {med}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid sm:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 rounded-2xl bg-surface border border-border animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-8 text-danger text-sm">{error}</div>
      ) : results.length === 0 ? (
        <div className="app-card text-center py-10 px-4 space-y-3">
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center bg-surface-2 border border-border text-lg">
            🔍
          </div>
          <div>
            <p className="text-text-primary font-medium text-sm">
              {isHindi
                ? `"${query}" के लिए कोई जन औषधि जेनेरिक दवा नहीं मिली`
                : <>No Jan Aushadhi generic medicines matched &ldquo;{query}&rdquo;</>}
            </p>
            <p className="text-muted text-xs mt-1 max-w-md mx-auto">
              {isHindi
                ? "जेनेरिक सॉल्ट, सक्रिय तत्व या लोकप्रिय ब्रांड नाम (जैसे Dolo, Paracetamol, Metformin, Pantoprazole, Augmentin) से खोजने का प्रयास करें।"
                : "Try searching by generic salt, active ingredient, or popular brand name (e.g. Dolo, Paracetamol, Metformin, Pantoprazole, Augmentin)."}
            </p>
          </div>
          {didYouMean && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setQuery(didYouMean)}
                className="text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
                style={{
                  background: "var(--accent-glow)",
                  color: "var(--accent)",
                  border: "1px solid var(--accent)",
                }}
              >
                Did you mean: <strong>{didYouMean}</strong>?
              </button>
            </div>
          )}
          {suggestions.length > 0 && (
            <div className="pt-2">
              <p className="text-xs text-text-secondary mb-2 font-medium">
                Try searching for these available medicines:
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {suggestions.map((sug) => (
                  <button
                    key={sug}
                    type="button"
                    onClick={() => setQuery(sug)}
                    className="text-xs px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20 transition-colors"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {results.map((item) => {
            const isExpanded = !!expandedAlternatives[item.drug_code];
            const hasAlts = item.alternatives && item.alternatives.length > 0;

            return (
              <div
                key={`${item.sr_no}-${item.drug_code}`}
                className="rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all card-hover"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-text-primary leading-snug">
                        {item.generic_name}
                      </p>
                      <p className="text-xs text-muted mt-1">
                        {item.unit_size ? `Pack: ${item.unit_size} · ` : ""}
                        Code #{item.drug_code}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-lg font-bold text-emerald-400">
                        ₹{item.mrp.toFixed(2)}
                      </span>
                      <p className="text-[10px] text-muted">Govt. MRP</p>
                    </div>
                  </div>

                  {/* Savings pill if comparative branded data exists */}
                  {item.estimatedSavings && (
                    <div className="mt-2.5">
                      <span
                        className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                        style={{
                          background: "rgba(74,222,128,0.12)",
                          color: "#16a34a",
                          border: "1px solid rgba(74,222,128,0.25)",
                        }}
                      >
                        <span>💰 Save {item.estimatedSavings.savingsPercent}% vs branded (~₹{item.estimatedSavings.typicalBrandedPrice.toFixed(0)})</span>
                      </span>
                    </div>
                  )}

                  {/* Available alternatives accordion */}
                  {hasAlts && (
                    <div className="mt-3 pt-2.5 border-t border-border">
                      <button
                        type="button"
                        onClick={() => toggleAlternatives(item.drug_code)}
                        className="flex items-center justify-between w-full text-xs font-semibold hover:opacity-90 transition-opacity text-emerald-600 dark:text-emerald-400"
                      >
                        <span className="flex items-center gap-1.5">
                          <span>{isExpanded ? "▲" : "▼"}</span>
                          <span>
                            {isExpanded ? "Hide" : "View"} {item.alternatives?.length} alternative option{item.alternatives && item.alternatives.length > 1 ? "s" : ""} (other strengths &amp; packs)
                          </span>
                        </span>
                        <span className="text-[10px] text-muted">PMBJP</span>
                      </button>

                      {isExpanded && item.alternatives && (
                        <div className="mt-2.5 space-y-1.5 pl-2 border-l-2 border-emerald-500/30">
                          {item.alternatives.map((alt) => (
                            <div
                              key={alt.drug_code}
                              className="flex items-center justify-between gap-2 p-2 rounded-xl text-xs"
                              style={{
                                background: "var(--surface-2)",
                                border: "1px solid var(--border)",
                              }}
                            >
                              <div className="min-w-0 flex-1">
                                <p className="font-semibold text-text-primary truncate">
                                  {alt.generic_name}
                                </p>
                                <p className="text-[10px] text-muted mt-0.5">
                                  {alt.unit_size ? `Pack: ${alt.unit_size} · ` : ""}Code #{alt.drug_code}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                  ₹{alt.mrp.toFixed(2)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onExplainMedicine(alt.generic_name)}
                                  className="text-[10px] font-semibold px-2 py-1 rounded-md transition-colors"
                                  style={{
                                    background: "var(--accent-glow)",
                                    color: "var(--accent)",
                                    border: "1px solid var(--accent)",
                                  }}
                                >
                                  Explain
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-border mt-1">
                  <span className="text-[11px] text-muted">
                    {t.pmbjpGeneric}
                  </span>
                  <button
                    type="button"
                    onClick={() => onExplainMedicine(item.generic_name)}
                    className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all hover:opacity-90"
                    style={{
                      background: "var(--accent-glow)",
                      color: "var(--accent)",
                      border: "1px solid var(--accent)",
                    }}
                  >
                    {t.explainThis}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
