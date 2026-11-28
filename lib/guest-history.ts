import type { Explanation } from "@/types";

const GUEST_HISTORY_KEY = "dw_guest_history_v1";
const MAX_ITEMS = 50;

export function getGuestHistory(): Explanation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(GUEST_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGuestHistoryItem(item: {
  medicine_name: string;
  language: string;
  explanation_text: string;
  generic_name?: string | null;
}): Explanation | null {
  if (typeof window === "undefined") return null;
  try {
    const existing = getGuestHistory();
    const entry: Explanation = {
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      medicine_name: item.medicine_name,
      language: item.language,
      explanation_text: item.explanation_text,
      generic_name: item.generic_name ?? null,
      created_at: new Date().toISOString(),
    };
    const updated = [entry, ...existing].slice(0, MAX_ITEMS);
    localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(updated));
    return entry;
  } catch {
    return null;
  }
}

export function deleteGuestHistoryItem(id: string): Explanation[] {
  if (typeof window === "undefined") return [];
  try {
    const updated = getGuestHistory().filter((item) => item.id !== id);
    localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function clearGuestHistory(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(GUEST_HISTORY_KEY);
  } catch {
    // ignore storage errors
  }
}
