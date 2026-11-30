"use client";

import { useState, useRef, useEffect } from "react";
import type { Language } from "@/types";
import { LANGUAGE_LABELS, LANGUAGE_ENGLISH_NAMES } from "@/types";
import { getChatTranslations } from "@/lib/chat-translations";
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
  onLanguageChange?: (language: Language) => void;
  initialMessages?: Message[];
  medicineName?: string;
  genericName?: string | null;
  onAskPharmacist?: () => void;
  janaushadhiMatch?: JanaushadhiProductInfo | null;
}

function renderContent(content: string) {
  const lines = content.split("\n");
  return lines.map((line, li) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <span
        key={li}
        className="block"
        style={{ minHeight: line === "" ? "0.75em" : undefined }}
      >
        {parts.map((part, pi) =>
          part.startsWith("**") && part.endsWith("**") ? (
            <strong key={pi} style={{ color: "#fbe2a7", fontWeight: 600 }}>
              {part.slice(2, -2)}
            </strong>
          ) : (
            part
          )
        )}
      </span>
    );
  });
}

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
  onLanguageChange,
  initialMessages = [],
  medicineName,
  genericName,
  onAskPharmacist,
  janaushadhiMatch,
}: ChatInterfaceProps) {
  const [currentLanguage, setCurrentLanguage] = useState<Language>(language);

  useEffect(() => {
    setCurrentLanguage(language);
  }, [language]);

  const handleLanguageSelect = (newLang: Language) => {
    setCurrentLanguage(newLang);
    onLanguageChange?.(newLang);
  };

  const t = getChatTranslations(currentLanguage);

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
          language: currentLanguage,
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
        <div className="mt-4 mb-2 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 bg-surface border border-border shadow-xs">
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
              {t.disclaimer}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {janaushadhiMatch && (
              <button
                type="button"
                onClick={() => setShowJanaushadhi((v) => !v)}
                className="text-xs px-2.5 py-1 rounded-full transition-all"
                style={{
                  background: "rgba(74,222,128,0.1)",
                  border: "1px solid rgba(74,222,128,0.25)",
                  color: "#4ade80",
                }}
              >
                Jan Aushadhi ₹{janaushadhiMatch.mrp.toFixed(2)}
              </button>
            )}
            <div className="flex items-center gap-1.5 bg-surface-2 border border-border rounded-xl px-2.5 py-1">
              <span className="text-[11px] text-text-secondary hidden sm:inline">
                {t.languageLabel}:
              </span>
              <select
                value={currentLanguage}
                onChange={(e) => handleLanguageSelect(e.target.value as Language)}
                className="text-xs bg-transparent text-text-primary focus:outline-none cursor-pointer font-medium"
                aria-label="Select conversation language"
              >
                {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                  <option key={code} value={code} className="bg-surface text-text-primary">
                    {label} ({LANGUAGE_ENGLISH_NAMES[code as Language]})
                  </option>
                ))}
              </select>
            </div>
          </div>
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
              className="w-10 h-10 rounded-full flex items-center justify-center font-bold mb-3 text-xs"
              style={{
                background: "rgba(251,226,167,0.12)",
                color: "#fbe2a7",
                border: "1px solid rgba(251,226,167,0.2)",
              }}
            >
              DS
            </div>
            <p className="font-medium mb-1 text-text-primary text-[15px]">
              {t.assistantTitle}
            </p>
            <p className="mb-4 text-muted text-sm">
              {t.assistantSubtitle}
            </p>
            <div className="mb-6 flex items-center justify-center gap-2">
              <span className="text-xs text-text-secondary">
                {t.languageLabel}:
              </span>
              <select
                value={currentLanguage}
                onChange={(e) => handleLanguageSelect(e.target.value as Language)}
                className="text-xs bg-surface-2 border border-border rounded-xl px-3 py-1.5 text-text-primary focus:border-accent outline-none cursor-pointer font-medium shadow-sm"
                aria-label="Select conversation language"
              >
                {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                  <option key={code} value={code} className="bg-surface text-text-primary">
                    {label} ({LANGUAGE_ENGLISH_NAMES[code as Language]})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {t.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="text-xs px-3 py-1.5 rounded-full transition-all text-left"
                  style={{
                    background: "rgba(251,226,167,0.06)",
                    border: "1px solid rgba(251,226,167,0.2)",
                    color: "#fbe2a7",
                  }}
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
                  className="flex items-start gap-3 rounded-2xl p-4 bg-surface border border-border shadow-sm"
                >
                  <AssistantAvatar />
                  <div className="flex-1 min-w-0">
                    <div
                      className="font-devanagari text-text-primary text-[15px] leading-relaxed"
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
                              className="w-1.5 h-1.5 rounded-full animate-bounce bg-accent/60"
                              style={{
                                animationDelay: `${d}ms`,
                              }}
                            />
                          ))}
                        </span>
                      ) : null}
                    </div>
                    {msg.content && !(isStreaming && i === messages.length - 1) && (
                      <div className="flex items-center justify-end mt-3 pt-2 border-t border-border/60">
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.content, i)}
                          className="text-[11px] px-2.5 py-1 rounded-lg transition-colors bg-surface-2 border border-border text-text-secondary hover:text-text-primary"
                        >
                          {copiedIndex === i ? t.copied : t.copy}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[78%] px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm leading-relaxed bg-accent/20 border border-accent/40 text-text-primary shadow-sm font-medium">
                    {msg.content}
                  </div>
                </div>
              )
            )}

            {/* Quick follow-up chips right after initial explanation */}
            {!hasFollowUps && !isStreaming && (
              <div className="flex flex-wrap gap-2 pt-1">
                {t.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => sendMessage(s)}
                    className="text-xs px-3.5 py-1.5 rounded-full transition-all border border-white/10 text-text-secondary bg-white/[0.03] hover:border-accent/40 hover:text-accent"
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
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-400"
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
            {t.resetChat}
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
              {t.orderOnline}
            </button>
          )}
          {janaushadhiMatch && (
            <button
              type="button"
              onClick={() => setShowJanaushadhi((v) => !v)}
              className="flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full transition-all"
              style={{
                background: showJanaushadhi
                  ? "rgba(74,222,128,0.2)"
                  : "rgba(74,222,128,0.08)",
                border: "1px solid rgba(74,222,128,0.3)",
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
              {showJanaushadhi ? t.hideGeneric : t.cheaperGeneric}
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
            {t.nearby}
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
              {t.askPharmacist}
            </button>
          )}
        </div>
      )}

      {/* Sticky Mobile-Friendly Input area */}
      <div className="sticky bottom-0 z-30 pt-2 pb-3 px-1 sm:px-0 bg-background/95 backdrop-blur-md border-t border-border/40 sm:border-t-0 sm:bg-transparent sm:backdrop-blur-none mt-auto">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="w-full"
        >
          <div className="flex items-end gap-2.5 sm:gap-3 rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 focus-within:border-accent transition-colors shadow-lg bg-surface border border-border">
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
              placeholder={t.placeholder}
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
                const el = e.target as HTMLTextAreaElement;
                el.style.height = "auto";
                el.style.height = Math.min(el.scrollHeight, 120) + "px";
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
          {t.sendHint}
        </p>
      </div>
    </div>
  );
}
