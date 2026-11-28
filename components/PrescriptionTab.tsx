"use client";

import { useState, useRef, useCallback } from "react";
import LanguageSelector from "@/components/LanguageSelector";
import { saveGuestHistoryItem } from "@/lib/guest-history";
import type { Language } from "@/types";

type ResultStatus = "loading" | "done" | "error";

interface JanaushadhiItem {
  generic_name: string;
  unit_size: string;
  mrp: number;
  drug_code?: string;
}

interface MedicineResult {
  medicine: string;
  explanation: string;
  generic_name?: string | null;
  janaushadhi_match?: JanaushadhiItem | null;
  status: ResultStatus;
}

function renderContent(content: string) {
  return content.split("\n").map((line, li) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    const rendered = parts.map((part, pi) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={pi} style={{ color: "#fbe2a7" }}>
          {part.slice(2, -2)}
        </strong>
      ) : (
        part
      )
    );
    if (line.startsWith("**") && line.endsWith("**")) {
      return (
        <p key={li} className="font-semibold mt-3 mb-1" style={{ color: "#fbe2a7" }}>
          {rendered}
        </p>
      );
    }
    return line.trim() ? (
      <p key={li} className="text-sm leading-relaxed mb-1" style={{ color: "#c4d8e0" }}>
        {rendered}
      </p>
    ) : (
      <div key={li} className="h-1" />
    );
  });
}

function SkeletonCard({ medicine }: { medicine: string }) {
  return (
    <div
      className="rounded-2xl p-6"
      style={{
        background: "#12242e",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <p className="text-sm font-semibold mb-2" style={{ color: "#fbe2a7" }}>
        {medicine}
      </p>
      <p className="text-xs mb-4" style={{ color: "#6b8a9a" }}>
        Generating explanation...
      </p>
      <div className="space-y-2.5">
        {[85, 65, 92, 55].map((w, i) => (
          <div
            key={i}
            className="h-3 rounded-full animate-pulse"
            style={{ width: `${w}%`, background: "rgba(255,255,255,0.07)" }}
          />
        ))}
      </div>
    </div>
  );
}

function ResultCard({
  result,
  onRetry,
  onPharmacist,
}: {
  result: MedicineResult;
  onRetry: () => void;
  onPharmacist: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);

  const handleCopy = () => {
    navigator.clipboard?.writeText(
      `${result.medicine}\n\n${result.explanation}\n\n— DawaiSathi (दवाई साथी)`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (result.status === "error") {
    return (
      <div
        className="rounded-2xl p-6"
        style={{
          background: "#12242e",
          border: "1px solid rgba(239,68,68,0.28)",
        }}
      >
        <p className="text-sm font-semibold mb-2" style={{ color: "#fbe2a7" }}>
          {result.medicine}
        </p>
        <p className="text-xs mb-4" style={{ color: "#a8bec9" }}>
          Could not get explanation for this medicine.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="text-xs px-3.5 py-1.5 rounded-full transition-all"
          style={{
            background: "rgba(251,226,167,0.12)",
            color: "#fbe2a7",
            border: "1px solid rgba(251,226,167,0.25)",
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
      style={{
        background: "#12242e",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="font-semibold text-base" style={{ color: "#fbe2a7" }}>
              {result.medicine}
            </p>
            {result.generic_name && (
              <p className="text-[11px] text-muted mt-0.5">
                Salt: {result.generic_name}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="flex-shrink-0 text-xs px-2.5 py-1 rounded-lg transition-all"
            style={{
              background: "rgba(255,255,255,0.05)",
              color: copied ? "#4ade80" : "#8ba6b5",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {copied ? "✓ Copied" : "Copy"}
          </button>
        </div>

        {/* Jan Aushadhi match */}
        {result.janaushadhi_match && (
          <div
            className="mb-4 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2"
            style={{
              background: "rgba(74,222,128,0.08)",
              border: "1px solid rgba(74,222,128,0.22)",
            }}
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-emerald-400">
                Jan Aushadhi Generic
              </p>
              <p className="text-xs text-text-primary truncate">
                {result.janaushadhi_match.generic_name}
              </p>
            </div>
            <span className="text-sm font-bold text-emerald-400 shrink-0">
              ₹{result.janaushadhi_match.mrp.toFixed(2)}
            </span>
          </div>
        )}

        {/* Explanation */}
        <div className="mb-5">{renderContent(result.explanation)}</div>
      </div>

      {/* Footer */}
      <div
        className="flex items-center justify-between gap-2 pt-3"
        style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs mr-1" style={{ color: "#6b8a9a" }}>
            Helpful?
          </span>
          <button
            type="button"
            onClick={() => setFeedback("up")}
            aria-label="Helpful"
            className="transition-transform hover:scale-110"
            style={{
              opacity: feedback === "down" ? 0.3 : 1,
              color: feedback === "up" ? "#4ade80" : "#6b8a9a",
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 10v12" />
              <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setFeedback("down")}
            aria-label="Not helpful"
            className="transition-transform hover:scale-110"
            style={{
              opacity: feedback === "up" ? 0.3 : 1,
              color: feedback === "down" ? "#f87171" : "#6b8a9a",
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17 14V2" />
              <path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          onClick={onPharmacist}
          className="text-xs font-medium text-emerald-400 hover:underline"
        >
          Ask Pharmacist →
        </button>
      </div>
    </div>
  );
}

export default function PrescriptionTab({
  onGoExplain,
  onAskPharmacist,
  isSignedIn = false,
  initialLanguage = "hindi",
}: {
  onGoExplain: () => void;
  onAskPharmacist: (medicine: string, language: Language, explanation: string) => void;
  isSignedIn?: boolean;
  initialLanguage?: Language;
}) {
  const [stage, setStage] = useState<"upload" | "review" | "results">("upload");
  const [isDragging, setIsDragging] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [medicines, setMedicines] = useState<string[]>([]);
  const [handwritten, setHandwritten] = useState(false);
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [newMedicine, setNewMedicine] = useState("");
  const [results, setResults] = useState<MedicineResult[]>([]);
  const [explaining, setExplaining] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setExtractError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setExtractError("Image too large. Maximum size is 10MB.");
      return;
    }

    setExtractError("");
    setExtracting(true);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreviewUrl(dataUrl);
      const base64 = dataUrl.split(",")[1];

      try {
        const res = await fetch("/api/prescription/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image_base64: base64,
            image_media_type: file.type,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Extraction failed");

        setMedicines(data.medicines || []);
        setHandwritten(Boolean(data.handwritten));
        setStage("review");
      } catch (err) {
        setExtractError(
          err instanceof Error ? err.message : "Could not read prescription."
        );
      } finally {
        setExtracting(false);
      }
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (extracting) return;
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [extracting, processFile]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const removeMedicine = (i: number) =>
    setMedicines((prev) => prev.filter((_, idx) => idx !== i));

  const addMedicine = () => {
    const trimmed = newMedicine.trim();
    if (
      trimmed &&
      medicines.length < 8 &&
      !medicines.some((m) => m.toLowerCase() === trimmed.toLowerCase())
    ) {
      setMedicines((prev) => [...prev, trimmed]);
    }
    setNewMedicine("");
  };

  const handleExplainAll = async () => {
    if (medicines.length === 0) return;

    setExplaining(true);
    setResults(
      medicines.map((m) => ({ medicine: m, explanation: "", status: "loading" }))
    );
    setStage("results");

    try {
      const res = await fetch("/api/prescription/explain-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicines, language }),
      });

      if (!res.ok || !res.body) {
        setResults((prev) => prev.map((r) => ({ ...r, status: "error" })));
        setExplaining(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "result") {
              if (!isSignedIn) {
                saveGuestHistoryItem({
                  medicine_name: data.medicine,
                  language,
                  explanation_text: data.explanation,
                  generic_name: data.generic_name,
                });
              }
              setResults((prev) => {
                const next = [...prev];
                const idx =
                  typeof data.index === "number" && next[data.index]
                    ? data.index
                    : next.findIndex((r) => r.medicine === data.medicine);
                if (idx !== -1) {
                  next[idx] = {
                    medicine: data.medicine,
                    explanation: data.explanation,
                    generic_name: data.generic_name ?? null,
                    janaushadhi_match: data.janaushadhi_match ?? null,
                    status: "done",
                  };
                }
                return next;
              });
            } else if (data.type === "error") {
              setResults((prev) => {
                const next = [...prev];
                const idx =
                  typeof data.index === "number" && next[data.index]
                    ? data.index
                    : next.findIndex((r) => r.medicine === data.medicine);
                if (idx !== -1) next[idx] = { ...next[idx], status: "error" };
                return next;
              });
            } else if (data.type === "done") {
              setExplaining(false);
            }
          } catch {
            // skip malformed
          }
        }
      }
    } catch {
      setResults((prev) =>
        prev.map((r) => (r.status === "loading" ? { ...r, status: "error" } : r))
      );
    } finally {
      setExplaining(false);
    }
  };

  const retryOne = async (medicine: string) => {
    setResults((prev) =>
      prev.map((r) =>
        r.medicine === medicine
          ? { ...r, status: "loading", explanation: "" }
          : r
      )
    );

    try {
      const res = await fetch("/api/prescription/explain-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicines: [medicine], language }),
      });
      if (!res.ok || !res.body) throw new Error("failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "result") {
              setResults((prev) =>
                prev.map((r) =>
                  r.medicine === medicine
                    ? {
                        medicine,
                        explanation: data.explanation,
                        generic_name: data.generic_name ?? null,
                        janaushadhi_match: data.janaushadhi_match ?? null,
                        status: "done",
                      }
                    : r
                )
              );
            } else if (data.type === "error") {
              setResults((prev) =>
                prev.map((r) =>
                  r.medicine === medicine ? { ...r, status: "error" } : r
                )
              );
            }
          } catch {
            // skip
          }
        }
      }
    } catch {
      setResults((prev) =>
        prev.map((r) =>
          r.medicine === medicine ? { ...r, status: "error" } : r
        )
      );
    }
  };

  const reset = () => {
    setStage("upload");
    setImagePreviewUrl("");
    setMedicines([]);
    setResults([]);
    setExtractError("");
    setExtracting(false);
    setExplaining(false);
    setHandwritten(false);
    setNewMedicine("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCopyAll = () => {
    const text = results
      .filter((r) => r.status === "done")
      .map((r) => `## ${r.medicine}\n${r.explanation}`)
      .join("\n\n---\n\n");
    if (!text) return;
    navigator.clipboard?.writeText(`${text}\n\n— DawaiSathi (दवाई साथी)`);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1600);
  };

  const stepIndex = stage === "upload" ? 1 : stage === "review" ? 2 : 3;
  const StepBar = (
    <div className="flex items-center justify-center gap-2 mb-4 text-xs">
      {[
        { n: 1, label: "Upload" },
        { n: 2, label: "Review" },
        { n: 3, label: "Explanations" },
      ].map((s, idx) => (
        <div key={s.n} className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold"
              style={
                stepIndex >= s.n
                  ? { background: "#fbe2a7", color: "#0d1c24" }
                  : { background: "rgba(255,255,255,0.06)", color: "#6b8a9a" }
              }
            >
              {s.n}
            </span>
            <span
              style={{
                color: stepIndex >= s.n ? "#f0f8ff" : "#6b8a9a",
                fontWeight: stepIndex === s.n ? 600 : 400,
              }}
            >
              {s.label}
            </span>
          </div>
          {idx < 2 && <span className="text-white/15">—</span>}
        </div>
      ))}
    </div>
  );

  // ── Upload stage ──────────────────────────────────────────────────────────
  if (stage === "upload") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-6 px-4 app-section">
        <div className="w-full max-w-[680px] flex flex-col gap-3">
          {StepBar}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => !extracting && fileInputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center gap-3 rounded-2xl transition-all p-8 ${
              extracting ? "cursor-wait opacity-85" : "cursor-pointer"
            }`}
            style={{
              minHeight: 240,
              border: `2px dashed ${
                isDragging ? "rgba(251,226,167,0.65)" : "rgba(255,255,255,0.14)"
              }`,
              background: isDragging
                ? "rgba(251,226,167,0.05)"
                : "rgba(18,36,46,0.55)",
            }}
          >
            {extracting ? (
              <>
                <div className="relative w-12 h-12">
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{ border: "2px solid rgba(251,226,167,0.12)" }}
                  />
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-accent animate-spin" />
                </div>
                <p className="text-sm font-medium text-text-primary">
                  Reading your prescription...
                </p>
                <p className="text-xs text-muted">
                  Detecting medicines &amp; checking generic alternatives
                </p>
              </>
            ) : (
              <>
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{
                    background: "rgba(251,226,167,0.1)",
                    border: "1px solid rgba(251,226,167,0.2)",
                  }}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#fbe2a7"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <path d="M12 11h4" />
                    <path d="M12 16h4" />
                    <path d="M8 11h.01" />
                    <path d="M8 16h.01" />
                  </svg>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-base text-text-primary">
                    Upload your prescription photo
                  </p>
                  <p className="text-xs mt-1 text-muted">
                    Supports printed &amp; handwritten prescriptions · JPG / PNG / WebP · Max 10MB
                  </p>
                </div>
                <span
                  className="text-xs px-4 py-1.5 rounded-full font-medium"
                  style={{
                    background: "rgba(251,226,167,0.1)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.22)",
                  }}
                >
                  Browse or drag &amp; drop
                </span>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={extracting}
            onChange={handleFileChange}
          />

          {extractError && (
            <p className="text-xs text-center text-danger bg-danger/10 border border-danger/20 rounded-xl px-4 py-2.5">
              ⚠ {extractError}
            </p>
          )}
        </div>
      </div>
    );
  }

  // ── Review stage ──────────────────────────────────────────────────────────
  if (stage === "review") {
    return (
      <div className="flex-1 flex flex-col py-6 px-4 max-w-4xl mx-auto w-full gap-4 app-section">
        {StepBar}

        {handwritten && (
          <div
            className="flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm"
            style={{
              background: "rgba(251,191,36,0.08)",
              border: "1px solid rgba(251,191,36,0.25)",
              color: "#fbbf24",
            }}
          >
            <svg
              className="flex-shrink-0 mt-0.5"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
            <span>
              Handwritten prescription detected — please verify or edit medicine names below before explaining.
            </span>
          </div>
        )}

        {medicines.length === 0 && (
          <div
            className="flex items-start gap-2 rounded-xl px-4 py-3 text-sm"
            style={{
              background: "rgba(248,113,113,0.08)",
              border: "1px solid rgba(248,113,113,0.25)",
              color: "#f87171",
            }}
          >
            <span>
              Could not detect medicines automatically. Add them manually below or use the{" "}
              <button
                type="button"
                onClick={onGoExplain}
                className="underline underline-offset-2 font-medium"
              >
                Explain tab
              </button>
              .
            </span>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-5">
          {/* Left: preview */}
          <div
            className="rounded-2xl overflow-hidden flex flex-col items-center justify-center p-3"
            style={{
              background: "#12242e",
              border: "1px solid rgba(255,255,255,0.07)",
              minHeight: 260,
            }}
          >
            {imagePreviewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreviewUrl}
                alt="Uploaded prescription"
                className="w-full h-full object-contain max-h-72 rounded-xl"
              />
            )}
            <button
              type="button"
              onClick={reset}
              className="mt-3 text-xs text-muted hover:text-text-primary underline underline-offset-2"
            >
              Upload a different image
            </button>
          </div>

          {/* Right: medicine chips + controls */}
          <div className="flex flex-col gap-4 app-card">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-xs font-semibold text-text-secondary">
                  {medicines.length > 0
                    ? `${medicines.length} medicine${
                        medicines.length > 1 ? "s" : ""
                      } ready`
                    : "No medicines added yet"}
                </p>
                <span className="text-[11px] text-muted">
                  {medicines.length}/8 max
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {medicines.map((m, i) => (
                  <span
                    key={`${m}-${i}`}
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium"
                    style={{
                      background: "rgba(251,226,167,0.1)",
                      border: "1px solid rgba(251,226,167,0.24)",
                      color: "#fbe2a7",
                    }}
                  >
                    {m}
                    <button
                      type="button"
                      onClick={() => removeMedicine(i)}
                      aria-label={`Remove ${m}`}
                      className="hover:opacity-60 transition-opacity ml-0.5"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMedicine}
                  onChange={(e) => setNewMedicine(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addMedicine()}
                  disabled={medicines.length >= 8}
                  placeholder={
                    medicines.length >= 8
                      ? "Maximum 8 medicines reached"
                      : "Add medicine manually..."
                  }
                  className="flex-1 text-xs bg-surface-2 border border-border rounded-xl px-3 py-2 text-text-primary placeholder:text-muted/60 focus:outline-none focus:border-accent/50"
                />
                <button
                  type="button"
                  onClick={addMedicine}
                  disabled={!newMedicine.trim() || medicines.length >= 8}
                  className="text-xs px-3.5 py-2 rounded-xl font-medium transition-all disabled:opacity-40"
                  style={{
                    background: "rgba(251,226,167,0.12)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.22)",
                  }}
                >
                  Add
                </button>
              </div>
            </div>

            <LanguageSelector selected={language} onChange={setLanguage} />

            <button
              type="button"
              onClick={handleExplainAll}
              disabled={medicines.length === 0}
              className="w-full py-3.5 rounded-xl font-bold text-sm transition-all active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                background: "#fbe2a7",
                color: "#0d1c24",
              }}
            >
              Explain All Medicines {medicines.length > 0 ? `(${medicines.length})` : ""}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Results stage ─────────────────────────────────────────────────────────
  const doneCount = results.filter((r) => r.status === "done").length;
  const combinedExplanation = results
    .filter((r) => r.status === "done")
    .map((r) => `${r.medicine}:\n${r.explanation}`)
    .join("\n\n");

  return (
    <div className="flex-1 flex flex-col py-6 px-4 max-w-4xl mx-auto w-full app-section">
      {StepBar}

      <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
        <div>
          <p className="text-sm font-semibold text-text-primary">
            {doneCount} / {results.length} medicines explained
          </p>
          <p className="text-xs text-muted">
            {explaining ? "Processing sequentially..." : "Complete"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {doneCount > 0 && !explaining && (
            <button
              type="button"
              onClick={handleCopyAll}
              className="text-xs px-3 py-1.5 rounded-full border border-border text-text-secondary hover:text-accent transition-all"
            >
              {copiedAll ? "✓ Copied All" : "Copy All"}
            </button>
          )}
          <button
            type="button"
            onClick={reset}
            className="text-xs px-3 py-1.5 rounded-full border border-border text-text-secondary hover:text-text-primary transition-all"
          >
            Scan new prescription
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        {results.map((result) =>
          result.status === "loading" ? (
            <SkeletonCard key={result.medicine} medicine={result.medicine} />
          ) : (
            <ResultCard
              key={result.medicine}
              result={result}
              onRetry={() => retryOne(result.medicine)}
              onPharmacist={() =>
                onAskPharmacist(result.medicine, language, result.explanation)
              }
            />
          )
        )}
      </div>

      {!explaining && (
        <div className="flex flex-col items-center gap-3 pb-4">
          <button
            type="button"
            onClick={() =>
              onAskPharmacist(
                results.map((r) => r.medicine).join(", "),
                language,
                combinedExplanation
              )
            }
            className="px-5 py-2.5 rounded-full text-sm font-semibold transition-all"
            style={{
              background: "rgba(74,222,128,0.12)",
              color: "#4ade80",
              border: "1px solid rgba(74,222,128,0.28)",
            }}
          >
            Still confused? Talk to a Pharmacist (Free) →
          </button>
          <button
            type="button"
            onClick={reset}
            className="text-xs underline underline-offset-2 text-muted hover:text-text-secondary"
          >
            Upload another prescription
          </button>
        </div>
      )}
    </div>
  );
}
