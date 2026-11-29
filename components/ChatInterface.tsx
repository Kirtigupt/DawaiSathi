"use client";

import { useState, useRef, useEffect } from "react";
import type { Language } from "@/types";
import BuyMedicineLinks from "@/components/BuyMedicineLinks";
import NearbyHelp from "@/components/NearbyHelp";
import JanaushadhiMatch from "@/components/JanaushadhiMatch";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface JanaushadhiProductInfo {
  generic_name: string;
  unit_size: string;
  mrp: number;
  drug_code?: string;
  alternatives?: {
    generic_name: string;
    unit_size: string;
    mrp: number;
    drug_code?: string;
  }[];
}

interface ChatInterfaceProps {
  language: Language;
  initialMessages?: Message[];
  medicineName?: string;
  genericName?: string | null;
  onAskPharmacist?: () => void;
  janaushadhiMatch?: JanaushadhiProductInfo | null;
}

function renderContent(content: string) {
  return content.split("\n").map((line, li) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p
        key={li}
        className={li > 0 && line.trim() ? "mt-2" : li > 0 ? "mt-0.5" : ""}
      >
        {parts.map((part, pi) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={pi} style={{ color: "#fbe2a7", fontWeight: 600 }}>
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={pi}>{part}</span>
          )
        )}
      </p>
    );
  });
}

const SUGGESTIONS = [
  "What is this medicine used for?",
  "Can I take this after food?",
  "What are the common side effects?",
  "Can I take it with other medicines?",
];

function AssistantAvatar() {
  return (
    <div
      className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5"
      style={{
        background: "rgba(251,226,167,0.12)",
        color: "#fbe2a7",
        border: "1px solid rgba(251,226,167,0.2)",
      }}
    >
      DS
    </div>
  );
}

export default function ChatInterface({
  language,
  initialMessages = [],
  medicineName,
  genericName,
  onAskPharmacist,
  janaushadhiMatch,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [showBuyLinks, setShowBuyLinks] = useState(false);
  const [showNearby, setShowNearby] = useState(false);
  const [showJanaushadhi, setShowJanaushadhi] = useState(Boolean(janaushadhiMatch));
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const lastMedicineRef = useRef(medicineName);
  useEffect(() => {
    const isNewMedicine = lastMedicineRef.current !== medicineName;
    if (isNewMedicine) {
      lastMedicineRef.current = medicineName;
      setMessages(initialMessages);
    } else if (messages.length === 0 && initialMessages.length > 0) {
      setMessages(initialMessages);
    }
  }, [medicineName, initialMessages, messages.length]);

  useEffect(() => {
    if (janaushadhiMatch) setShowJanaushadhi(true);
  }, [janaushadhiMatch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard?.writeText(
      `${medicineName ? `${medicineName}\n\n` : ""}${text}\n\n— DawaiSathi (दवाई साथी)`
    );
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1600);
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming) return;

    setInput("");
    setError("");

    const userMessage: Message = { role: "user", content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages([...updatedMessages, { role: "assistant", content: "" }]);
    setIsStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          language,
          medicineName,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setMessages((prev) => prev.slice(0, -1));
        setError(data.error || "Something went wrong");
        setIsStreaming(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setError("Failed to read response");
        setMessages((prev) => prev.slice(0, -1));
        setIsStreaming(false);
        return;
      }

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
            if (data.type === "text") {
              setMessages((prev) => {
                const next = [...prev];
                next[next.length - 1] = {
                  ...next[next.length - 1],
                  content: next[next.length - 1].content + data.text,
                };
                return next;
              });
            } else if (data.type === "error") {
              setError(data.error);
              setMessages((prev) => prev.slice(0, -1));
            }
          } catch {
            // skip malformed SSE
          }
        }
      }
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : "Network error";
      const userMsg =
        rawMsg === "Load failed" || rawMsg === "Failed to fetch"
          ? "Connection interrupted. Please try again."
          : rawMsg;
      setError(userMsg);
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsStreaming(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      // On desktop, Enter sends the message. On mobile devices, Shift+Enter or Enter in textarea shouldn't break composition
      const isMobile =
        typeof window !== "undefined" &&
        ("ontouchstart" in window || window.innerWidth < 768);
      if (!isMobile) {
        e.preventDefault();
        sendMessage();
      }
    }
  };

  const isEmpty = messages.length === 0;
  const hasFollowUps = messages.length > initialMessages.length;

  return (
    <div className="flex flex-col flex-1" style={{ minHeight: "480px" }}>
      {/* Medicine summary header bar */}
      {medicineName && !isEmpty && (
        <div
          className="mt-4 mb-2 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2"
          style={{
            background: "rgba(18,36,46,0.75)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-text-primary">
                {medicineName}
              </h2>
              {genericName && (
                <span
                  className="text-[11px] px-2.5 py-0.5 rounded-full font-medium"
                  style={{
                    background: "rgba(251,226,167,0.1)",
                    color: "#fbe2a7",
                    border: "1px solid rgba(251,226,167,0.22)",
                  }}
                >
                  Salt: {genericName}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted mt-0.5">
              For information only — always follow your doctor&apos;s prescription
            </p>
          </div>
          {janaushadhiMatch && (
            <button
              type="button"
              onClick={() => setShowJanaushadhi((v) => !v)}
              className="text-xs font-semibold px-3 py-1 rounded-full transition-all"
              style={{
                background: "rgba(74,222,128,0.12)",
                color: "#4ade80",
                border: "1px solid rgba(74,222,128,0.25)",
              }}
            >
              Generic MRP ₹{janaushadhiMatch.mrp.toFixed(2)}
            </button>
          )}
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        {isEmpty ? (
          <div
            className="flex flex-col items-center justify-center text-center h-full py-16 px-4"
            style={{ minHeight: "380px" }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center font-bold mb-4"
              style={{
                background: "rgba(251,226,167,0.1)",
                color: "#fbe2a7",
                border: "1px solid rgba(251,226,167,0.2)",
                fontSize: "11px",
                letterSpacing: "0.05em",
              }}
            >
              DS
            </div>
            <p className="font-medium mb-1 text-text-primary text-[15px]">
              DawaiSathi Assistant
            </p>
            <p className="mb-7 text-muted text-sm">
              Ask any follow-up question about your medicine
            </p>
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="text-xs px-3.5 py-2 rounded-full transition-all border border-white/10 text-text-secondary bg-white/[0.03] hover:border-accent/40 hover:text-accent"
                >
                  {s}
                </button>
              ))}
            </div>
            <div ref={bottomRef} />
          </div>
        ) : (
          <div className="flex flex-col gap-5 py-4 px-1">
            {messages.map((msg, i) =>
              msg.role === "assistant" ? (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-2xl p-4"
                  style={{
                    background: "rgba(18,36,46,0.55)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  <AssistantAvatar />
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-devanagari"
                      style={{
                        color: "rgba(255,255,255,0.92)",
                        fontSize: "15px",
                        lineHeight: "1.75",
                      }}
                    >
                      {msg.content ? (
                        <>
                          {renderContent(msg.content)}
                          {isStreaming && i === messages.length - 1 && (
                            <span className="inline-block w-0.5 h-4 bg-accent ml-0.5 animate-pulse align-middle" />
                          )}
                        </>
                      ) : isStreaming && i === messages.length - 1 ? (
                        <span className="flex items-center gap-1.5 py-1.5">
                          {[0, 150, 300].map((d) => (
                            <span
                              key={d}
                              className="w-1.5 h-1.5 rounded-full animate-bounce"
                              style={{
                                background: "rgba(251,226,167,0.65)",
                                animationDelay: `${d}ms`,
                              }}
                            />
                          ))}
                        </span>
                      ) : null}
                    </div>
                    {msg.content && !(isStreaming && i === messages.length - 1) && (
                      <div className="flex items-center justify-end mt-3 pt-2 border-t border-white/5">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.content, i)}
                          className="text-[11px] px-2.5 py-1 rounded-lg transition-colors"
                          style={{
                            background: "rgba(255,255,255,0.04)",
                            color: copiedIndex === i ? "#4ade80" : "#8ba6b5",
                            border: "1px solid rgba(255,255,255,0.08)",
                          }}
                        >
                          {copiedIndex === i ? "✓ Copied" : "Copy"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div key={i} className="flex justify-end">
                  <div
                    className="max-w-[78%] px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm leading-relaxed"
                    style={{
                      background: "rgba(251,226,167,0.12)",
                      border: "1px solid rgba(251,226,167,0.22)",
                      color: "#f0f8ff",
                    }}
                  >
                    {msg.content}
                  </div>
                </div>
              )
            )}

            {/* Quick follow-up chips right after initial explanation */}
            {!hasFollowUps && !isStreaming && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="text-xs px-3 py-1.5 rounded-full transition-all border border-white/10 text-text-secondary bg-white/[0.03] hover:border-accent/40 hover:text-accent"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Inline tools */}
      {showJanaushadhi && janaushadhiMatch && (
        <div className="pt-2 pb-1">
          <JanaushadhiMatch
            genericName={janaushadhiMatch.generic_name}
            unitSize={janaushadhiMatch.unit_size}
            mrp={janaushadhiMatch.mrp}
            drugCode={janaushadhiMatch.drug_code}
            alternatives={janaushadhiMatch.alternatives}
          />
        </div>
      )}

      {showNearby && (
        <div className="pt-2 pb-1">
          <NearbyHelp />
        </div>
      )}

      {showBuyLinks && medicineName && (
        <div className="pt-2 pb-1">
          <BuyMedicineLinks medicineName={medicineName} />
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex justify-center pb-2 px-2">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs"
            style={{
              background: "rgba(248,113,113,0.1)",
              border: "1px solid rgba(248,113,113,0.25)",
              color: "#f87171",
            }}
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="opacity-70 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Reset link */}
      {hasFollowUps && (
        <div className="flex justify-center pb-1">
          <button
            type="button"
            onClick={() => {
              setMessages(initialMessages);
              setError("");
            }}
            className="text-xs text-muted/70 hover:text-text-secondary transition-colors"
          >
            Reset follow-up chat
          </button>
        </div>
      )}

      {/* Action chips */}
      {!isEmpty && (medicineName || onAskPharmacist) && (
        <div className="flex justify-center gap-2 pb-2 pt-1 flex-wrap">
          {medicineName && (
            <button
              type="button"
              onClick={() => setShowBuyLinks((v) => !v)}
              className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full transition-all"
              style={{
                background: showBuyLinks
                  ? "rgba(251,226,167,0.16)"
                  : "rgba(251,226,167,0.07)",
                border: "1px solid rgba(251,226,167,0.25)",
                color: "#fbe2a7",
              }}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              Order online
            </button>
          )}
          {janaushadhiMatch && (
            <button
              type="button"
              onClick={() => setShowJanaushadhi((v) => !v)}
              className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full transition-all"
              style={{
                background: showJanaushadhi
                  ? "rgba(74,222,128,0.16)"
                  : "rgba(74,222,128,0.07)",
                border: "1px solid rgba(74,222,128,0.25)",
                color: "#4ade80",
              }}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
                <line x1="16" y1="8" x2="2" y2="22" />
                <line x1="17.5" y1="15" x2="9" y2="15" />
              </svg>
              {showJanaushadhi ? "Hide generic" : "Cheaper generic"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowNearby((v) => !v)}
            className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full transition-all"
            style={{
              background: showNearby
                ? "rgba(168,190,201,0.16)"
                : "rgba(168,190,201,0.07)",
              border: "1px solid rgba(168,190,201,0.25)",
              color: "#a8bec9",
            }}
          >
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Nearby
          </button>
          {onAskPharmacist && (
            <button
              type="button"
              onClick={onAskPharmacist}
              className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full transition-all hover:opacity-90"
              style={{
                background: "rgba(74,222,128,0.1)",
                border: "1px solid rgba(74,222,128,0.25)",
                color: "#4ade80",
              }}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              Ask a pharmacist (Free)
            </button>
          )}
        </div>
      )}

      {/* Sticky Mobile-Friendly Input area */}
      <div className="sticky bottom-0 z-30 pt-2 pb-3 px-1 sm:px-0 bg-[#0d1c24]/95 backdrop-blur-md border-t border-border/40 sm:border-t-0 sm:bg-transparent sm:backdrop-blur-none mt-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="w-full"
        >
          <div
            className="flex items-end gap-2.5 sm:gap-3 rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 focus-within:border-accent/40 transition-colors shadow-lg shadow-black/20"
            style={{
              background: "rgba(18, 36, 46, 0.95)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                setTimeout(() => {
                  inputRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                  });
                }, 250);
              }}
              placeholder="Ask about dosage, food, side effects..."
              disabled={isStreaming}
              rows={1}
              autoComplete="off"
              autoCorrect="off"
              className="flex-1 bg-transparent focus:outline-none resize-none disabled:opacity-60 text-text-primary placeholder:text-muted/60 text-base sm:text-sm leading-relaxed"
              style={{
                minHeight: "26px",
                maxHeight: "120px",
              }}
              onInput={(e) => {
                const t = e.target as HTMLTextAreaElement;
                t.style.height = "auto";
                t.style.height = Math.min(t.scrollHeight, 120) + "px";
              }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isStreaming}
              aria-label="Send message"
              className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
              style={
                input.trim() && !isStreaming
                  ? { background: "#fbe2a7", color: "#0d1c24" }
                  : {
                      background: "rgba(255,255,255,0.06)",
                      color: "rgba(255,255,255,0.3)",
                    }
              }
            >
              {isStreaming ? (
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              )}
            </button>
          </div>
        </form>
        <p className="text-center mt-1.5 text-[11px] text-muted/60 hidden sm:block">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
