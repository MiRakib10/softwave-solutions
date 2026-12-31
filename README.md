# Softwave Solutions — Digital Engineering & AI Studio Platform

Production full-cycle software & AI studio website paired with a high-speed **Executive Admin Workspace (`SOFTWAVE • OS`)** and **Supabase Storage portfolio photo uploads**, deployed on **Vercel (`sin1` Singapore)** at **`https://softwave-solutions.vercel.app`**.

## Highlights (v2.3)
- **Logo-Aligned Sea-Green & Ocean-Blue Dual Theme:** Obsidian-Navy (`#070B12`) + Luminous Sea-Green (`#18E0C0`) & Ocean-Blue (`#22B8F6`) Dark Mode paired with a crisp Arctic-White (`#F4F8FC`) + Deep Sea-Teal (`#0A8A7D`) Light Mode, toggled via a **slow 1.25-second radial theme sweep** in a clean sticky navbar (`SOFTWAVE • SOLUTIONS`, no Admin or USD/BDT clutter).
- **Futuristic Technology Digital Abstract Background & Hero Motion:**
  - Site-wide **Futuristic Digital Abstract Canvas** (`AmbientBackdrop.tsx`): receding 3D perspective cyber-grid horizon, 45°/90° digital circuit traces with racing luminous pulses, counter-rotating holographic HUD rings, floating hexagons, abstract digital mesh, and fiber-optic light streaks.
  - Hero **Kinetic Wave Canvas** (`SoftwaveWaveCanvas.tsx`): pointer-reactive sine ribbons, traveling energy packets, neural constellation links, and sonar ripples.
  - Streamlined **4-Second Animated 3×3 Poster Hero** (`SoftwaveHeroStage.tsx`): synchronized rotating editorial headline + floating, 3D-tilting 9-capability poster (including **ML & Deep Learning**, **AI Solutions**, **Agentic AI**, and **Digital Marketing**) + custom interactive cursor.
- **Direct Conversion:** Inline `#book` consultation form (`SW-XXXXXX` receipt) + floating **WhatsApp "Free Consultation"** button featuring the official green WhatsApp logo (`#25D366`).
- **Fast Executive Admin Panel (`/admin`):**
  - Server-side manual email/password login (`POST /api/admin/login`) + React `cache()` auth deduplication + `vercel.json` pinned to **`sin1`** (co-located with Supabase `ap-southeast-1`).
  - **Our Work & Pics CMS (`/admin/work`):** Drag-and-drop cover image uploads to Supabase Storage (`portfolio-media`, 5 MB max, PNG/JPG/WebP/AVIF), Add/Edit/Delete, optimistic Publish/Draft toggles, and 1-click Copy Live Link.
  - **Leads CRM (`/admin/leads`):** Server-preloaded Table & Kanban displaying client Phone/WhatsApp with 1-click **Call Direct (`tel:`)**, **WhatsApp (`wa.me`)**, and **Send Email (`mailto:`)** actions across Dashboard, CRM, and Lead Detail, plus Services CMS, Site Settings, Pipeline Breakdown Chart, and `⌘K` Command Palette.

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
- [document/design.md](./document/design.md) — Complete UI/UX Design System, Color Tokens, Wireframes & Motion Spec (v2.3)
- [document/idea.md](./document/idea.md) — Vision, design principles & capabilities (v2.3)
- [document/prd.md](./document/prd.md) — Product Requirements Document (v2.3)
- [document/prd-analysis.md](./document/prd-analysis.md) — Evolution log & production hardening tracker (v2.3)
- [document/architecture.md](./document/architecture.md) — System architecture (Next.js 15 + Supabase + Vercel `sin1`) (v2.3)
- [document/database.md](./document/database.md) — PostgreSQL 17 schema, RLS policies & `portfolio-media` Storage (v2.3)
- [document/api-spec.md](./document/api-spec.md) — REST API & image upload contracts (v2.3)
- [document/dfd.md](./document/dfd.md) — Data Flow Diagrams (Context, Level 1, Level 2) (v2.3)
- [document/prompt.md](./document/prompt.md) — Master build prompt (v2.3)
- [document/agent.md](./document/agent.md) — Coding agent rules & invariants (v2.3)
- [requirement-validation.md](./requirement-validation.md) — Live verification log & test matrix (v2.3)
