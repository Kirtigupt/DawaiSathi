# DawaiSathi — Project Log

## Project: दवाई साथी (DawaiSathi)
**Purpose:** 100% free medicine explanation tool for Indian patients in 11 Indian languages.
**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Supabase (Auth, DB, Realtime) · Google Gemini · Sarvam AI (with Gemini fallback) · Vercel

---

## Core Architecture

| Area | Implementation |
|---|---|
| `lib/ai.ts`, `app/api/explain/route.ts` | Unlimited free medicine explanations and photo OCR via Gemini, streamed over SSE |
| `app/api/prescription/*` | Prescription extraction & sequential medicine explanations |
| `app/api/chat/route.ts` | Follow-up medicine chat (Sarvam AI with Gemini fallback) |
| `lib/janaushadhi.ts`, `app/api/janaushadhi/route.ts` | PMBJP Jan Aushadhi catalog (2,439 generic medicines & MRPs) |
| `app/api/nearby/route.ts`, `components/NearbyHelp.tsx` | Browser geolocation + Google Places / coordinate-based Google Maps search |
| `components/AuthProvider.tsx`, `middleware.ts`, `app/auth/callback/route.ts` | Google OAuth PKCE flow + session persistence |
| `app/api/pharmacist/*`, `app/pharmacist/page.tsx` | Free pharmacist callback requests & Realtime chat with live online availability check |
| `lib/guest-history.ts`, `app/history/page.tsx` | Local history for guests + cloud history in Supabase when signed in |
| `supabase/fresh-schema.sql` | Database schema (`users`, `explanations`, `profiles`, `callback_requests`, `chats`) |
| `tests/` | Unit (`run-unit.cjs`), integration (`verify-all.mjs`), AI (`verify-gemini.mjs`), Supabase (`verify-supabase.mjs`) suites |
