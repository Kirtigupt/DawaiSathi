import crypto from "crypto";
import type { NextRequest } from "next/server";

export const GUEST_SEARCH_LIMIT = 2;
export const GUEST_COOKIE_NAME = "ds_guest_session";

interface GuestSessionData {
  id: string;
  searches: string[];
  count: number;
  iat: number;
}

function getSecretKey(): string {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "dawaisathi_guest_secret_fallback_key_2026"
  );
}

function signData(payload: string): string {
  const secret = getSecretKey();
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function parseGuestSession(request: NextRequest): GuestSessionData {
  const cookie = request.cookies.get(GUEST_COOKIE_NAME)?.value;
  if (!cookie) {
    return {
      id: crypto.randomUUID(),
      searches: [],
      count: 0,
      iat: Date.now(),
    };
  }

  try {
    const [encoded, signature] = cookie.split(".");
    if (!encoded || !signature) {
      throw new Error("Invalid cookie format");
    }

    const expectedSig = signData(encoded);
    if (signature !== expectedSig) {
      throw new Error("Invalid signature");
    }

    const decodedStr = Buffer.from(encoded, "base64url").toString("utf8");
    const data = JSON.parse(decodedStr) as GuestSessionData;

    if (!Array.isArray(data.searches) || typeof data.count !== "number") {
      throw new Error("Invalid cookie data");
    }

    return data;
  } catch {
    return {
      id: crypto.randomUUID(),
      searches: [],
      count: 0,
      iat: Date.now(),
    };
  }
}

export function createGuestCookieValue(data: GuestSessionData): string {
  const encoded = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  const signature = signData(encoded);
  return `${encoded}.${signature}`;
}

export function normalizeMedicineName(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

export function verifyGuestCanSearch(
  request: NextRequest,
  medicineName: string
): {
  allowed: boolean;
  count: number;
  isRepeat: boolean;
  searches: string[];
  session: GuestSessionData;
} {
  const session = parseGuestSession(request);
  const normalized = normalizeMedicineName(medicineName);
  const isRepeat = session.searches.includes(normalized);

  if (isRepeat) {
    return {
      allowed: true,
      count: session.searches.length,
      isRepeat: true,
      searches: session.searches,
      session,
    };
  }

  const allowed = session.searches.length < GUEST_SEARCH_LIMIT;
  return {
    allowed,
    count: session.searches.length,
    isRepeat: false,
    searches: session.searches,
    session,
  };
}

export function appendGuestSearch(
  session: GuestSessionData,
  medicineName: string
): { updatedSession: GuestSessionData; cookieValue: string; isNew: boolean } {
  const normalized = normalizeMedicineName(medicineName);
  let updatedSearches = session.searches;
  let isNew = false;

  if (!session.searches.includes(normalized)) {
    updatedSearches = [...session.searches, normalized];
    isNew = true;
  }

  const updatedSession: GuestSessionData = {
    ...session,
    searches: updatedSearches,
    count: updatedSearches.length,
  };

  const cookieValue = createGuestCookieValue(updatedSession);
  return { updatedSession, cookieValue, isNew };
}
