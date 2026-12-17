# DawaiSathi (दवाई साथी)

**Medicine explanation tool for Indian patients — in their own language, 100% free.**

**Live Demo:** [https://dawai-sathi-t2vh.vercel.app](https://dawai-sathi-t2vh.vercel.app)

---

## What it does

73 crore Indians cannot read English prescriptions. DawaiSathi bridges that gap by explaining any medicine — what it's for, how to take it, side effects, and warnings — in plain, simple language across 11 Indian languages.

**Core features:**
- **Type or photograph** — Enter a medicine name or snap a photo of any strip, bottle, or packaging
- **Prescription scanner** — Upload a printed or handwritten prescription to extract and explain up to 8 medicines
- **Jan Aushadhi generic finder** — Automatically matches and lets you search 2,439 official PMBJP government generic medicines and MRPs
- **11 Indian languages** — Hindi, English, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu
- **Medicine chat** — Ask follow-up questions in a conversational interface
- **Nearby medical help** — Find nearby pharmacies, doctors, and Jan Aushadhi Kendras
- **Free pharmacist consultation** — Request a free callback and live chat with a licensed pharmacist (`/pharmacist` portal)
- **History** — Saved locally for guests and synced to Supabase for signed-in users (`/history`)

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router), Tailwind CSS |
| AI | Google Gemini (`gemini-2.5-flash`) + Sarvam AI (`sarvam-m` with Gemini fallback) |
| Auth & DB | Supabase Auth (Google OAuth) & PostgreSQL |
| Generic Data | PMBJP Jan Aushadhi catalog (2,439 products) |

---

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local` and fill in your credentials.

### 3. Set up Supabase database
Run `supabase/fresh-schema.sql` in your Supabase SQL Editor and enable Google Auth if using cloud sign-in and pharmacist consultations.

### 4. Run locally
```bash
npm run dev
```

---

> For information only — not medical advice. Always consult your doctor.
