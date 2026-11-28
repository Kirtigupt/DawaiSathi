"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createClient } from "@/lib/supabase";
import type {
  CallbackRequestItem,
  Language,
  PharmacistChatMessage,
  UserProfile,
} from "@/types";
import { LANGUAGE_LABELS } from "@/types";

interface PharmacistModalProps {
  onClose: () => void;
  onRequireAuth: () => void;
  user: UserProfile | null;
  medicineName: string;
  language: Language;
  explanation: string;
}

export default function PharmacistModal({
  onClose,
  onRequireAuth,
  user,
  medicineName,
  language,
  explanation,
}: PharmacistModalProps) {
  const supabase = useMemo(() => createClient(), []);
  const [tab, setTab] = useState<"request" | "consultations">("request");
  const [phone, setPhone] = useState(
    (user?.phone || "").replace(/^\+91/, "").replace(/\D/g, "").slice(-10)
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [requests, setRequests] = useState<CallbackRequestItem[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [selectedReq, setSelectedReq] = useState<CallbackRequestItem | null>(
    null
  );
  const [messages, setMessages] = useState<PharmacistChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const [availability, setAvailability] = useState<{
    loading: boolean;
    configured: boolean;
    pharmacistAvailable: boolean;
    availableCount: number;
  }>({
    loading: true,
    configured: false,
    pharmacistAvailable: false,
    availableCount: 0,
  });
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/pharmacist/request?check=availability", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data) {
          setAvailability({
            loading: false,
            configured: Boolean(data.configured),
            pharmacistAvailable: Boolean(data.pharmacistAvailable),
            availableCount: Number(data.availableCount) || 0,
          });
        } else {
          setAvailability((prev) => ({ ...prev, loading: false }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAvailability((prev) => ({ ...prev, loading: false }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadRequests = useCallback(async () => {
    if (!user) return;
    setLoadingRequests(true);
    try {
      const res = await fetch("/api/pharmacist/request");
      if (res.ok) {
        const data = await res.json();
        setRequests(data.requests || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingRequests(false);
    }
  }, [user]);

  useEffect(() => {
    if (user && tab === "consultations") {
      loadRequests();
    }
  }, [user, tab, loadRequests]);

  useEffect(() => {
    if (!selectedReq) {
      setMessages([]);
      return;
    }

    let cancelled = false;
    const fetchMsgs = async () => {
      try {
        const res = await fetch(
          `/api/pharmacist/chat?requestId=${encodeURIComponent(selectedReq.id)}`
        );
        if (res.ok && !cancelled) {
          const data = await res.json();
          setMessages(data.messages || []);
        }
      } catch {
        // ignore
      }
    };
    fetchMsgs();

    let channelCleanup = () => {};
    if (supabase) {
      const channel = supabase
        .channel(`patient_chat_${selectedReq.id}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "chats",
            filter: `callback_request_id=eq.${selectedReq.id}`,
          },
          (payload) => {
            const incoming = payload.new as PharmacistChatMessage;
            setMessages((prev) =>
              prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
            );
          }
        )
        .subscribe();
      channelCleanup = () => {
        supabase.removeChannel(channel);
      };
    }

    return () => {
      cancelled = true;
      channelCleanup();
    };
  }, [selectedReq, supabase]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmitRequest = async () => {
    if (!user) {
      onRequireAuth();
      return;
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/pharmacist/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          medicine_name: medicineName || "General Medicine Query",
          language,
          explanation,
          phone: `+91${digits}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit request.");
        return;
      }
      setSuccessMsg(
        data.pharmacistAvailable
          ? "Callback requested! An available pharmacist will review your query shortly."
          : "Request saved! No pharmacist is currently online right now, so your request has been queued for review when a pharmacist comes online."
      );
      if (data.request) {
        setRequests((prev) => [data.request, ...prev]);
        setSelectedReq(data.request);
      }
      setTab("consultations");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelRequest = async (id: string) => {
    try {
      const res = await fetch("/api/pharmacist/request", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "cancelled" }),
      });
      if (res.ok) {
        setRequests((prev) =>
          prev.map((r) => (r.id === id ? { ...r, status: "cancelled" } : r))
        );
      }
    } catch {
      // ignore
    }
  };

  const handleSendChat = async () => {
    if (!selectedReq || !chatInput.trim() || sendingChat) return;
    const text = chatInput.trim();
    setChatInput("");
    setSendingChat(true);
    try {
      const res = await fetch("/api/pharmacist/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId: selectedReq.id, message: text }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.message) {
          setMessages((prev) =>
            prev.some((m) => m.id === data.message.id)
              ? prev
              : [...prev, data.message]
          );
        }
      }
    } finally {
      setSendingChat(false);
    }
  };

  const statusBadge = (status: CallbackRequestItem["status"]) => {
    const map = {
      pending: { bg: "rgba(251,226,167,0.14)", color: "#fbe2a7", label: "Pending" },
      accepted: { bg: "rgba(74,222,128,0.14)", color: "#4ade80", label: "Active" },
      completed: { bg: "rgba(168,190,201,0.14)", color: "#a8bec9", label: "Completed" },
      cancelled: { bg: "rgba(248,113,113,0.12)", color: "#f87171", label: "Cancelled" },
    }[status];
    return (
      <span
        className="text-[11px] font-medium px-2 py-0.5 rounded-full"
        style={{ background: map.bg, color: map.color }}
      >
        {map.label}
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-border rounded-2xl w-full max-w-md p-6 animate-slide-up shadow-2xl max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div>
            <h2 className="text-text-primary font-semibold text-lg">
              Talk to a Pharmacist
            </h2>
            <p className="text-text-secondary text-xs mt-0.5">
              Free consultation &amp; live chat · {LANGUAGE_LABELS[language]}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close pharmacist dialog"
            className="text-muted hover:text-text-primary transition-colors w-8 h-8 flex items-center justify-center rounded-full hover:bg-surface-2"
          >
            ✕
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-white/5 mb-4 shrink-0">
          <button
            type="button"
            onClick={() => {
              setTab("request");
              setSelectedReq(null);
            }}
            className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={
              tab === "request"
                ? { background: "rgba(251,226,167,0.16)", color: "#fbe2a7" }
                : { color: "#6b8a9a" }
            }
          >
            New Request
          </button>
          <button
            type="button"
            onClick={() => setTab("consultations")}
            className="flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={
              tab === "consultations"
                ? { background: "rgba(251,226,167,0.16)", color: "#fbe2a7" }
                : { color: "#6b8a9a" }
            }
          >
            My Requests {requests.length > 0 ? `(${requests.length})` : ""}
          </button>
        </div>

        {tab === "request" ? (
          <div className="space-y-4 overflow-y-auto">
            <div className="rounded-xl border border-border bg-surface-2/40 p-4 space-y-2.5 text-sm">
              <div className="flex items-start gap-3">
                <span className="text-base">💊</span>
                <div className="min-w-0">
                  <p className="text-text-primary font-medium truncate">
                    {medicineName || "General Medicine Query"}
                  </p>
                  <p className="text-muted text-xs">
                    Language: {LANGUAGE_LABELS[language]}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-base">📞</span>
                <div>
                  <p className="text-text-primary font-medium">
                    Free pharmacist callback &amp; chat request
                  </p>
                  <p className="text-muted text-xs">
                    {availability.loading
                      ? "Checking whether a pharmacist is currently online…"
                      : !availability.configured
                      ? "Pharmacist callback service is not configured in this environment."
                      : availability.pharmacistAvailable
                      ? `${availability.availableCount} pharmacist${availability.availableCount === 1 ? "" : "s"} currently online to review free requests.`
                      : "No pharmacist is currently online right now. You can still submit a free request for review or use Nearby Medical Help."}
                  </p>
                </div>
              </div>
            </div>

            {!availability.loading && !availability.configured && (
              <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 p-3 text-xs text-amber-200">
                Pharmacist callbacks are unavailable until Supabase pharmacist staffing is configured. All AI medicine features and Nearby Medical Help work right away for free.
              </div>
            )}

            {user ? (
              <div>
                <label className="block text-text-secondary text-xs font-medium mb-1.5">
                  Mobile number for callback
                </label>
                <div className="flex items-center gap-2 bg-surface-2 border border-border rounded-xl px-3 py-2.5">
                  <span className="text-text-secondary text-sm select-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => {
                      setError("");
                      setPhone(e.target.value.replace(/\D/g, ""));
                    }}
                    className="flex-1 bg-transparent text-text-primary text-sm outline-none placeholder:text-muted/60"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-accent/25 bg-accent/5 p-3.5 text-xs text-text-secondary">
                Sign in with Google so the pharmacist can call or chat with you securely.
              </div>
            )}

            <button
              type="button"
              onClick={handleSubmitRequest}
              disabled={submitting || (!availability.loading && !availability.configured)}
              className="w-full rounded-xl py-3 font-bold text-sm transition-all active:scale-[0.99] disabled:opacity-50"
              style={{ background: "#fbe2a7", color: "#0d1c24" }}
            >
              {!user
                ? "Sign in to Request Free Callback"
                : submitting
                ? "Submitting request…"
                : "Request Free Pharmacist Callback"}
            </button>

            {error && (
              <p className="text-danger text-xs text-center bg-danger/10 rounded-lg px-3 py-2">
                {error}
              </p>
            )}
          </div>
        ) : !user ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm text-text-secondary">
              Sign in to view your pharmacist consultations and live chat.
            </p>
            <button
              type="button"
              onClick={onRequireAuth}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold"
              style={{ background: "#fbe2a7", color: "#0d1c24" }}
            >
              Sign in with Google
            </button>
          </div>
        ) : selectedReq ? (
          <div className="flex flex-col flex-1 min-h-[280px]">
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-border shrink-0">
              <button
                type="button"
                onClick={() => setSelectedReq(null)}
                className="text-xs text-muted hover:text-text-primary"
              >
                ← Back
              </button>
              <span className="text-xs font-semibold text-text-primary truncate max-w-[180px]">
                {selectedReq.medicine_name}
              </span>
              {statusBadge(selectedReq.status)}
            </div>

            {successMsg && (
              <div className="mb-2.5 text-xs rounded-xl px-3 py-2 bg-emerald-400/10 border border-emerald-400/25 text-emerald-300 shrink-0">
                {successMsg}
              </div>
            )}

            <div className="flex-1 overflow-y-auto space-y-2 py-2 pr-1">
              {messages.length === 0 ? (
                <div className="text-center py-8 text-xs text-muted">
                  {selectedReq.status === "pending"
                    ? "Waiting for a pharmacist to accept your request. You can leave a note below."
                    : "No messages yet. Say hello to your pharmacist."}
                </div>
              ) : (
                messages.map((m) => {
                  const isPatient = m.sender_role === "patient";
                  return (
                    <div
                      key={m.id}
                      className={`flex ${
                        isPatient ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className="max-w-[80%] px-3 py-2 rounded-2xl text-xs leading-relaxed"
                        style={
                          isPatient
                            ? {
                                background: "rgba(251,226,167,0.16)",
                                color: "#f0f8ff",
                              }
                            : {
                                background: "rgba(74,222,128,0.14)",
                                color: "#f0f8ff",
                              }
                        }
                      >
                        <p>{m.message}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatBottomRef} />
            </div>

            <div className="flex gap-2 pt-2.5 border-t border-border shrink-0">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                placeholder="Message pharmacist…"
                className="flex-1 bg-surface-2 border border-border rounded-xl px-3 py-2 text-xs text-text-primary outline-none focus:border-accent/50"
              />
              <button
                type="button"
                onClick={handleSendChat}
                disabled={!chatInput.trim() || sendingChat}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-40"
                style={{ background: "#fbe2a7", color: "#0d1c24" }}
              >
                Send
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2.5">
            {loadingRequests ? (
              <div className="py-8 text-center text-xs text-muted">
                Loading consultations…
              </div>
            ) : requests.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted">
                No pharmacist requests yet. Create one from the New Request tab.
              </div>
            ) : (
              requests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl p-3 border border-border bg-surface-2/50 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-text-primary truncate">
                        {r.medicine_name}
                      </p>
                      {statusBadge(r.status)}
                    </div>
                    <p className="text-[11px] text-muted mt-0.5">
                      {new Date(r.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {r.status === "pending" && (
                      <button
                        type="button"
                        onClick={() => handleCancelRequest(r.id)}
                        className="text-[11px] px-2.5 py-1 rounded-lg border border-border text-muted hover:text-danger"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedReq(r)}
                      className="text-[11px] px-2.5 py-1 rounded-lg font-medium"
                      style={{
                        background: "rgba(251,226,167,0.12)",
                        color: "#fbe2a7",
                      }}
                    >
                      Open Chat
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
