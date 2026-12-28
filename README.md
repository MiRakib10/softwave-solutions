# Softwave Solutions — Digital Engineering & AI Studio Platform

Production full-cycle software & AI studio website paired with a high-speed **Executive Admin Workspace (`SOFTWAVE • OS`)**, **Supabase Storage portfolio photo uploads**, and **Supabase Realtime Live Chat**, deployed on **Vercel (`sin1` Singapore)** at **`https://softwave-solutions.vercel.app`**.

## Highlights
- **Editorial Obsidian & Cyber-Lime UI (`#0A0A0C` / `#C8FF3E`):** Clean sticky navbar (`SOFTWAVE • SOLUTIONS`, no Admin or USD/BDT clutter) with a **slow 1.25-second radial Light/Dark theme sweep**.
- **Creative Software-Studio Motion:** Interactive flowing Softwave signal wave canvas, **Live Code-to-Product Hero** (5s auto-cycle, slow 1-char typing, igniting architecture blocks), **Living 2×4 AI/ML/Agentic AI Poster** (5s icon spotlights + 3D tilt), and custom spring cursor.
- **Fast Executive Admin Panel (`/admin`):**
  - Server-side manual email/password login (`POST /api/admin/login`) + React `cache()` auth deduplication + `vercel.json` pinned to **`sin1`** (co-located with Supabase `ap-southeast-1`).
  - **Our Work & Pics CMS (`/admin/work`):** Drag-and-drop cover image uploads to Supabase Storage (`portfolio-media`, 5 MB max, PNG/JPG/WebP/AVIF), Add/Edit/Delete, optimistic Publish/Draft toggles, and 1-click Copy Live Link.
  - **Leads CRM (`/admin/leads`), Realtime Live Chat (`/admin/chat`), Services CMS (`/admin/services`), Site Settings (`/admin/settings`), Pipeline Breakdown Chart, and `⌘K` Command Palette.**

## Local Quickstart
```bash
npm install
cp .env.example .env.local   # fill NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev                  # http://localhost:3000 (Admin at /admin/login)
```

## Verification Commands
```bash
npx tsc --noEmit
npm test
npm run build
```

## Documentation (`document/`)
- [document/idea.md](./document/idea.md) — Vision, design principles & capabilities
- [document/prd.md](./document/prd.md) — Product Requirements Document (v2.1)
- [document/prd-analysis.md](./document/prd-analysis.md) — Evolution log & production hardening tracker
- [document/architecture.md](./document/architecture.md) — System architecture (Next.js 15 + Supabase + Vercel `sin1`)
- [document/database.md](./document/database.md) — PostgreSQL 17 schema, RLS policies & `portfolio-media` Storage
- [document/api-spec.md](./document/api-spec.md) — REST API, image upload & Realtime contracts
- [document/dfd.md](./document/dfd.md) — Data Flow Diagrams (Context, Level 1, Level 2)
- [document/prompt.md](./document/prompt.md) — Master build prompt
- [document/agent.md](./document/agent.md) — Coding agent rules & invariants
- [requirement-validation.md](./requirement-validation.md) — Live verification log & test matrix
