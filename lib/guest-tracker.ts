export const GUEST_SEARCH_LIMIT = 2;
const GUEST_STATE_KEY = "dw_guest_state_v2";
const PENDING_SEARCH_KEY = "dw_pending_guest_search_v2";

export interface GuestState {
  searches: string[];
  count: number;
  limit: number;
}

export interface PendingGuestSearch {
  medicine: string;
  language?: string;
  tab?: "explain" | "prescription" | "generics";
}

export function normalizeMedicineName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function getGuestState(): GuestState {
  if (typeof window === "undefined") {
    return { searches: [], count: 0, limit: GUEST_SEARCH_LIMIT };
  }

  try {
    const raw = localStorage.getItem(GUEST_STATE_KEY);
    if (!raw) {
      return { searches: [], count: 0, limit: GUEST_SEARCH_LIMIT };
    }
    const data = JSON.parse(raw);
    const searches = Array.isArray(data.searches)
      ? data.searches.map((s: string) => normalizeMedicineName(String(s))).filter(Boolean)
      : [];
    return {
      searches,
      count: searches.length,
      limit: GUEST_SEARCH_LIMIT,
    };
  } catch {
    return { searches: [], count: 0, limit: GUEST_SEARCH_LIMIT };
  }
}

export function isMedicineAlreadySearched(medicineName: string): boolean {
  if (!medicineName) return false;
  const normalized = normalizeMedicineName(medicineName);
  const state = getGuestState();
  return state.searches.includes(normalized);
}

export function canGuestSearch(medicineName: string): boolean {
  if (!medicineName) return false;
  // If the guest already explained this exact medicine, re-explaining or changing language is always allowed!
  if (isMedicineAlreadySearched(medicineName)) {
    return true;
  }
  const state = getGuestState();
  return state.count < GUEST_SEARCH_LIMIT;
}

export function recordGuestSearch(medicineName: string): GuestState {
  if (typeof window === "undefined" || !medicineName) {
    return getGuestState();
  }

  try {
    const current = getGuestState();
    const normalized = normalizeMedicineName(medicineName);

    if (current.searches.includes(normalized)) {
      return current;
    }

    const updatedSearches = [...current.searches, normalized];
    const nextState: GuestState = {
      searches: updatedSearches,
      count: updatedSearches.length,
      limit: GUEST_SEARCH_LIMIT,
    };

    localStorage.setItem(GUEST_STATE_KEY, JSON.stringify(nextState));
    // Dispatch an event so listening UI components update immediately
    window.dispatchEvent(new Event("dawai_guest_state_change"));
    return nextState;
  } catch {
    return getGuestState();
  }
}

export function syncGuestStateFromServer(count: number, searches?: string[]): GuestState {
  if (typeof window === "undefined") return getGuestState();
  try {
    const current = getGuestState();
    const mergedSearches = Array.from(
      new Set([...current.searches, ...(searches || [])])
    );
    const finalCount = Math.max(mergedSearches.length, count);
    const nextState: GuestState = {
      searches: mergedSearches,
      count: finalCount,
      limit: GUEST_SEARCH_LIMIT,
    };
    localStorage.setItem(GUEST_STATE_KEY, JSON.stringify(nextState));
    window.dispatchEvent(new Event("dawai_guest_state_change"));
    return nextState;
  } catch {
    return getGuestState();
  }
}

export function getGuestIndicator(): {
  badge: string;
  shortBadge: string;
  remaining: number;
  used: number;
  limit: number;
  limitReached: boolean;
} {
  const state = getGuestState();
  const remaining = Math.max(0, GUEST_SEARCH_LIMIT - state.count);
  const used = Math.min(GUEST_SEARCH_LIMIT, state.count);
  const limitReached = state.count >= GUEST_SEARCH_LIMIT;

  let badge = "";
  let shortBadge = "";

  if (used === 0) {
    badge = "✨ 2 free medicine searches remaining";
    shortBadge = "2 free searches";
  } else if (used === 1) {
    badge = "✨ 1 free medicine search remaining";
    shortBadge = "1 free search left";
  } else {
    badge = "Free guest searches: 2 of 2 used";
    shortBadge = "2 of 2 used";
  }

  return {
    badge,
    shortBadge,
    remaining,
    used,
    limit: GUEST_SEARCH_LIMIT,
    limitReached,
  };
}

export function setPendingGuestSearch(search: PendingGuestSearch): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PENDING_SEARCH_KEY, JSON.stringify(search));
  } catch {}
}

export function getPendingGuestSearch(): PendingGuestSearch | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PENDING_SEARCH_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearPendingGuestSearch(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(PENDING_SEARCH_KEY);
  } catch {}
}
