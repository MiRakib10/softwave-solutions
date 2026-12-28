# Softwave Solution — Digital Engineering & AI Studio Platform

Production **Next.js 15 + Supabase (PostgreSQL 17, Auth, Realtime, RLS)** platform featuring an Obsidian (`#0A0A0C`) + Cyber-Lime (`#C8FF3E`) Liko-inspired editorial website (with Light/Dark mode toggle), interactive service & case study modals, SEO detail routes, live consultation booking, manual email/password Admin CRM, and Supabase Realtime live chat.

Full specifications live in [`document/`](./document/) (`prd.md`, `architecture.md`, `database.md`, `api-spec.md`, `dfd.md`, `prompt.md`, `agent.md`).

## Live Supabase Setup (`softwave-solution`)
- **Project Ref:** `muximrqhwuahkpxootrf` (`ap-southeast-1`, Postgres 17)
- **Tables:** `admin_users`, `site_settings`, `services`, `case_studies`, `leads`, `meetings`, `lead_activities`, `chat_conversations`, `chat_messages` (100% RLS enabled + Realtime on chat tables).

## Local Development

1. Copy `.env.example` to `.env.local` and set your Supabase URL & publishable key:
   ```bash
   cp .env.example .env.local
   ```
2. Install dependencies and start the dev server:
   ```bash
   npm install
   npm run dev
   ```
3. Open:
   - **Public Site:** http://localhost:3000
   - **Manual Admin Login:** http://localhost:3000/admin/login (`admin@softwavesolution.com` — change default password in Supabase Dashboard before production)

## Verification

```bash
npx tsc --noEmit
npm test
npm run build
```
