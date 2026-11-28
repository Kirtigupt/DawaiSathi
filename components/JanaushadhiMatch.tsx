"use client";

import { useState } from "react";

interface GenericAlternative {
  generic_name: string;
  unit_size: string;
  mrp: number;
  drug_code?: string;
}

interface Props {
  genericName: string;
  unitSize: string;
  mrp: number;
  drugCode?: string;
  alternatives?: GenericAlternative[];
}

export default function JanaushadhiMatch({
  genericName,
  unitSize,
  mrp,
  drugCode,
  alternatives = [],
}: Props) {
  const [showOthers, setShowOthers] = useState(false);
  const extraAlts = alternatives.filter(
    (a) => a.generic_name !== genericName || a.unit_size !== unitSize
  );

  return (
    <div
      className="rounded-2xl p-4"
      style={{
        background: "linear-gradient(135deg, rgba(18,36,46,0.95), rgba(16,42,38,0.8))",
        border: "1px solid rgba(74,222,128,0.28)",
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4ade80"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
            <line x1="16" y1="8" x2="2" y2="22" />
            <line x1="17.5" y1="15" x2="9" y2="15" />
          </svg>
          <span className="text-sm font-semibold" style={{ color: "#4ade80" }}>
            Cheaper Generic Available
          </span>
        </div>
        <span
          className="text-[11px] px-2 py-0.5 rounded-full"
          style={{
            background: "rgba(74,222,128,0.12)",
            color: "#86efac",
            border: "1px solid rgba(74,222,128,0.2)",
          }}
        >
          PMBJP Jan Aushadhi
        </span>
      </div>

      <div
        className="rounded-xl p-3.5 flex items-center justify-between gap-4"
        style={{
          background: "rgba(74,222,128,0.06)",
          border: "1px solid rgba(74,222,128,0.16)",
        }}
      >
        <div className="min-w-0">
          <p className="text-sm font-semibold" style={{ color: "#f0f8ff" }}>
            {genericName}
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs" style={{ color: "#8ba6b5" }}>
            {unitSize && <span>Pack: {unitSize}</span>}
            {drugCode && <span>· Code #{drugCode}</span>}
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xl font-bold leading-none" style={{ color: "#4ade80" }}>
            ₹{mrp.toFixed(2)}
          </p>
          <p className="text-[11px] mt-1" style={{ color: "#6b8a9a" }}>
            Govt. MRP
          </p>
        </div>
      </div>

      {extraAlts.length > 0 && (
        <div className="mt-2.5">
          <button
            type="button"
            onClick={() => setShowOthers((v) => !v)}
            className="text-xs font-medium hover:underline"
            style={{ color: "#86efac" }}
          >
            {showOthers
              ? "Hide other pack sizes / strengths"
              : `View ${extraAlts.length} more matching generic option${extraAlts.length > 1 ? "s" : ""}`}
          </button>
          {showOthers && (
            <div className="mt-2 space-y-1.5">
              {extraAlts.map((alt, i) => (
                <div
                  key={`${alt.generic_name}-${i}`}
                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg text-xs"
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium" style={{ color: "#e2edf3" }}>
                      {alt.generic_name}
                    </p>
                    {alt.unit_size && (
                      <p className="text-[11px]" style={{ color: "#6b8a9a" }}>
                        {alt.unit_size}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold shrink-0" style={{ color: "#4ade80" }}>
                    ₹{alt.mrp.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed" style={{ color: "#7f9baa" }}>
        Same active ingredient, government-verified quality — available at Jan Aushadhi Kendras. Use{" "}
        <strong style={{ color: "#a8bec9" }}>Nearby</strong> below to locate a Kendra near you.
      </p>
    </div>
  );
}
