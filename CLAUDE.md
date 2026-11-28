# CLAUDE.md

This file provides guidance to coding agents working in this repository.

## Commands

```bash
npm run dev      # start dev server (localhost:3000)
npm run build    # production build
npm start        # run production build
npm run lint     # next lint
node tests/run-unit.cjs
node tests/verify-all.mjs
```

## What this is

DawaiSathi (दवाई साथी) — a completely free Next.js 14 App Router app that explains Indian medicines (by name, blister strip photo, or prescription scan) in 11 Indian languages. All features are free with unlimited explanations and guest access (no signup required to try).

## Architecture

- **AI Backend ([lib/ai.ts](lib/ai.ts)):** Calls Google Gemini REST API (`gemini-2.5-flash`) directly via `fetch`, keyed off `GOOGLE_API_KEY` (supports comma-separated rotation with backoff). Follow-up chat ([app/api/chat/route.ts](app/api/chat/route.ts)) uses Sarvam AI (`SARVAM_API_KEY`, `sarvam-m`) and falls back to Gemini when `SARVAM_API_KEY` is unset.
- **Core Medicine Explain Flow ([app/api/explain/route.ts](app/api/explain/route.ts)):** Works for both guests and signed-in users with no usage caps. Streams Server-Sent Events (`medicine_name`, `generic_name`, `janaushadhi`, `text`, `done`, `error`). Saves explanation history to Supabase when authenticated (and client saves to `localStorage` for guests via [lib/guest-history.ts](lib/guest-history.ts)).
- **Prescription Flow:** [app/api/prescription/extract/route.ts](app/api/prescription/extract/route.ts) extracts medicine lists from prescription photos via Gemini, and [app/api/prescription/explain-all/route.ts](app/api/prescription/explain-all/route.ts) streams explanations sequentially.
- **Jan Aushadhi Matching ([lib/janaushadhi.ts](lib/janaushadhi.ts), [app/api/janaushadhi/route.ts](app/api/janaushadhi/route.ts)):** Matches and searches 2,439 PMBJP government generic medicines and MRPs from `data/janaushadhi-products.json`.
- **Auth & Persistence:** Supabase Auth with Google OAuth ([components/AuthProvider.tsx](components/AuthProvider.tsx), [components/AuthModal.tsx](components/AuthModal.tsx), [app/auth/callback/route.ts](app/auth/callback/route.ts), [middleware.ts](middleware.ts)).
- **Free Pharmacist Workflow ([app/api/pharmacist/request/route.ts](app/api/pharmacist/request/route.ts), [app/api/pharmacist/chat/route.ts](app/api/pharmacist/chat/route.ts), [app/pharmacist/page.tsx](app/pharmacist/page.tsx)):** Free callback requests and live chat backed by Supabase Realtime (`callback_requests` and `chats`). Live pharmacist availability is checked dynamically from `profiles` (`is_available = true`).
- **Nearby Medical Help ([app/api/nearby/route.ts](app/api/nearby/route.ts)):** Uses browser geolocation coordinates with Google Places API (`GOOGLE_MAPS_API_KEY`) when configured and coordinate-based Google Maps search fallback.
- **Database ([supabase/fresh-schema.sql](supabase/fresh-schema.sql)):** Canonical schema for `users`, `explanations`, `profiles`, `callback_requests`, and `chats` with RLS policies, triggers, and Realtime enabled.
- **Types ([types/index.ts](types/index.ts)):** Shared TypeScript types (`Language`, `UserProfile`, `Explanation`, `CallbackRequestItem`, `PharmacistChatMessage`, `LANGUAGE_LABELS`).

## Environment variables

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_API_KEY`, `SARVAM_API_KEY` (optional), `GOOGLE_MAPS_API_KEY` (optional), `NEXT_PUBLIC_POSTHOG_KEY` (optional), `SENTRY_DSN` (optional).
