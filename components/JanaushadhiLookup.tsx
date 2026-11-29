"use client";

import { useState, useEffect } from "react";

interface GenericResult {
  sr_no: number;
  drug_code: string;
  generic_name: string;
  unit_size: string;
  mrp: number;
  score: number;
  matchedBrand?: string | null;
  genericEquivalent?: string | null;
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
}: {
  onExplainMedicine: (name: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GenericResult[]>([]);
  const [totalProducts, setTotalProducts] = useState(2439);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchedBrand, setMatchedBrand] = useState<string | null>(null);
  const [genericEquivalent, setGenericEquivalent] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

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
              Jan Aushadhi Generic Price Finder
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Search {totalProducts.toLocaleString("en-IN")} official PMBJP government generic medicines &amp; MRPs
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
            Official PMBJP Price List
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
            placeholder="Search brand (e.g. Dolo, Augmentin), generic salt, or ingredient..."
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-muted/60 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-muted hover:text-text-primary px-1.5"
            >
              Clear
            </button>
          )}
        </div>

        {/* Brand match banner */}
        {matchedBrand && genericEquivalent && results.length > 0 && (
          <div
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs mt-3 transition-all"
            style={{
              background: "rgba(74,222,128,0.08)",
              border: "1px solid rgba(74,222,128,0.22)",
              color: "#86efac",
            }}
          >
            <span className="text-sm">💡</span>
            <span>
              Brand matched: <strong className="text-white">{matchedBrand}</strong> → Showing Jan Aushadhi generic equivalents for <strong className="text-emerald-300">{genericEquivalent}</strong>
            </span>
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
                      background: "rgba(251,226,167,0.14)",
                      borderColor: "rgba(251,226,167,0.45)",
                      color: "#fbe2a7",
                    }
                  : {
                      background: "rgba(255,255,255,0.03)",
                      borderColor: "rgba(255,255,255,0.08)",
                      color: "#a8bec9",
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
          <div className="w-10 h-10 mx-auto rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-lg">
            🔍
          </div>
          <div>
            <p className="text-text-primary font-medium text-sm">
              No Jan Aushadhi generic medicines matched &ldquo;{query}&rdquo;
            </p>
            <p className="text-muted text-xs mt-1 max-w-md mx-auto">
              Try searching by generic salt, active ingredient, or popular brand name (e.g. Dolo, Paracetamol, Metformin, Pantoprazole).
            </p>
          </div>
          {suggestions.length > 0 && (
            <div className="pt-2">
              <p className="text-xs text-text-secondary mb-2 font-medium">
                Try searching for these popular medicines:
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
          {results.map((item) => (
            <div
              key={`${item.sr_no}-${item.drug_code}`}
              className="rounded-2xl p-4 flex flex-col justify-between gap-3 transition-all card-hover"
              style={{
                background: "#12242e",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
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

              <div className="flex items-center justify-between pt-2 border-t border-white/5">
                <span className="text-[11px] text-muted">
                  PMBJP Generic Medicine
                </span>
                <button
                  type="button"
                  onClick={() => onExplainMedicine(item.generic_name)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all hover:opacity-90"
                  style={{
                    background: "rgba(251,226,167,0.12)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.25)",
                  }}
                >
                  Explain this →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
