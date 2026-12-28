# Softwave Solutions — Product Idea & Vision (v2.1)

## 1. Core Concept
**Softwave Solutions** is a full-cycle Digital Engineering & AI Studio website paired with a high-speed **Supabase-backed Executive Admin Workspace (`SOFTWAVE • OS`)** and **Supabase Realtime Live Chat**, deployed live on **Vercel (`sin1` Singapore edge)** at `https://softwave-solutions.vercel.app`.

Instead of a static brochure or fragile local-only demo, the platform combines:
1. **High-Contrast Editorial Agency Flagship (Liko-Inspired Obsidian & Cyber-Lime):** Deep obsidian (`#0A0A0C`), charcoal (`#111115`), off-white (`#F4F4F0`), and electric cyber-lime (`#C8FF3E`) with a **slow 1.25-second cinematic radial Light/Dark theme sweep** triggered from the navbar.
2. **Signature Software-Company Creative Motion:**
   - **Flowing "Softwave" Signal Wave Canvas** responding gently to the visitor's pointer.
   - **Live Code-to-Product Hero Stage** typing syntax-highlighted code character-by-character over ~4.2s per 5s cycle, pulsing energy beams into 3 live-igniting architecture & UI blocks across *Web & SaaS*, *Agentic AI*, *ML & Deep Learning*, and *Mobile & Cloud*.
   - **Living 2×4 Capabilities Poster** (`public/images/cover-softwave.png`) with synchronized glowing icon spotlight frames, 3D mouse perspective tilt, and a live 5s auto-rotating HUD.
   - **Interactive Custom Cursor** with spring-lagged outer ring, morphing labels (`BOOK`, `WORK`, `CODE`, `EXPLORE`, `VIEW`, `THEME`), and click ripples.
3. **Full-Cycle Capabilities (with Dedicated AI/ML Focus):**
   - Web & SaaS Platforms
   - Mobile App Development (Android & Cross-Platform)
   - **ML & Deep Learning** (Computer Vision, NLP, Quantized Edge Models)
   - **AI Solutions & Agentic AI** (Multi-Agent Workflows, RAG, Autonomous Tool Execution)
   - Backend, APIs, Cloud, CI/CD & SLA Maintenance
4. **Fast Executive Admin Panel (`SOFTWAVE • OS` at `/admin`):**
   - Clean manual email & password authentication via server-side `POST /api/admin/login` (intentionally kept out of the public navbar; quietly linked in the footer).
   - **Visual "Our Work & Pics" CMS** with direct drag-and-drop cover image uploads to **Supabase Storage (`portfolio-media`)**, instant live publishing, and 1-click shareable link copy.
   - **Leads CRM** (server-preloaded Table + Kanban, optimistic stage switching, internal notes timeline, CSV export, WhatsApp follow-up), **Realtime Live Chat Inbox** (1-click Convert to Lead), **Services CMS**, **Site Settings**, and a **`⌘K` Command Palette**.

## 2. Design & UX Principles
- **Clean Public Navbar:** Sticky glassmorphic `72px` bar with brand logo + `SOFTWAVE • SOLUTIONS` (cyber-lime dot), section links, **slow 1.25s radial Light/Dark toggle**, and `Book Appointment ↗` CTA. **No Admin button and no USD/BDT switcher in the navbar.**
- **Low-Latency Architecture:** Vercel Functions pinned to **`sin1` (Singapore)**—co-located with Supabase **`ap-southeast-1`**—paired with React `cache()` auth deduplication, instant loading skeletons, and optimistic UI updates.
- **Interactive + SEO Dual Access:** Homepage visitors inspect Services & Case Studies in fast modals while search engines index dedicated `/services/[slug]` and `/work/[slug]` pages with JSON-LD and dynamic OG images.

## 3. Document Map
- [prd.md](./prd.md) — Complete functional & non-functional requirements (v2.1)
- [prd-analysis.md](./prd-analysis.md) — Evolution log & production hardening tracker
- [architecture.md](./architecture.md) — Next.js 15 + Supabase + Vercel `sin1` architecture
- [database.md](./database.md) — PostgreSQL 17 schema, RLS policies & `portfolio-media` Storage bucket
- [api-spec.md](./api-spec.md) — REST API, Storage upload & Supabase Realtime contracts
- [dfd.md](./dfd.md) — Data Flow Diagrams (Context, Level 1, Level 2)
- [../requirement-validation.md](../requirement-validation.md) — Validation matrix & executed checks
- [prompt.md](./prompt.md) — Master reproducible build prompt
- [agent.md](./agent.md) — Coding agent guardrails & invariants
