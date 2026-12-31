# Softwave Solutions — Product Idea & Vision (v2.3)

## 1. Core Concept
**Softwave Solutions** is a full-cycle Digital Engineering & AI Studio website paired with a high-speed **Supabase-backed Executive Admin Workspace (`SOFTWAVE • OS`)**, deployed live on **Vercel (`sin1` Singapore edge)** at `https://softwave-solutions.vercel.app`.

Instead of a static brochure or fragile local-only demo, the platform combines:
1. **Logo-Aligned Editorial Agency Flagship (Sea-Green & Ocean-Blue Dual Theme):** Deep Obsidian-Navy (`#070B12`), Midnight Slate (`#0E1420`), Luminous Sea-Green (`#18E0C0`), and Electric Ocean-Blue (`#22B8F6`) paired with a crisp WCAG-compliant **Light Mode** (`#F4F8FC` canvas, `#0A8A7D` Deep Sea-Teal & `#0284C7` Ocean-Blue) activated via a **slow 1.25-second cinematic radial theme sweep** from the navbar.
2. **Futuristic Technology Digital Abstract Background & Signature Motion:**
   - **Site-Wide Futuristic Digital Abstract Canvas (`AmbientBackdrop.tsx`):** Receding 3D perspective cyber-grid horizon, procedural 45°/90° digital circuit traces with racing luminous pulses, counter-rotating holographic HUD rings, floating hexagons, abstract neural-mesh nodes, fiber-optic light streaks, and drifting aurora halos.
   - **Hero Kinetic "Softwave" Signal Wave Canvas (`SoftwaveWaveCanvas.tsx`):** 4 pointer-reactive sine ribbons with traveling energy packets, neural constellation links, magnetic cursor tethers, and ambient/click sonar ripples.
   - **Animated 3×3 Capabilities Poster Hero (`SoftwaveHeroStage.tsx`):** Clean 5/7 split showcasing a synchronized **4-second (`4000ms`)** auto-rotating editorial headline alongside the floating, 3D-tilting **3×3 Softwave Solutions Poster** (`public/images/cover-softwave.png`) with glowing icon spotlight rings, scanline shimmer, and interactive 4-dot HUD.
   - **Interactive Custom Cursor (`CustomCursor.tsx`):** Spring-lagged outer ring, contextual hover labels (`BOOK`, `WORK`, `EXPLORE`, `VIEW`, `THEME`), and click ripples.
3. **Full-Cycle 9-Pillar Capabilities (Showcased in the 3×3 Poster):**
   - Mobile Apps • Web Development • Backend & API
   - Cloud & Deployment • **ML & Deep Learning** • **AI Solutions**
   - **Agentic AI** • **Digital Marketing** • Maintenance & Bug Fixing
4. **Zero-Friction Conversion & Fast Executive Admin Panel (`SOFTWAVE • OS` at `/admin`):**
   - **Public Conversion:** Inline `#book` consultation form (`SW-XXXXXX` tracking code) + floating **WhatsApp "Free Consultation"** button with the official WhatsApp green logo (`#25D366`) — Live Chat removed for cleaner, instant WhatsApp engagement.
   - **Admin OS (`/admin`):** Manual email & password authentication via server-side `POST /api/admin/login` (kept out of the public navbar; quietly linked in the footer), **Visual "Our Work & Pics" CMS** with drag-and-drop uploads to **Supabase Storage (`portfolio-media`)**, server-preloaded **Leads CRM** (Table + Kanban with client Phone/WhatsApp display and 1-click **Call Direct**, **WhatsApp**, and **Send Email** actions, stage pills, internal notes, CSV export), **Services CMS**, **Site Settings**, and a **`⌘K` Command Palette**.

## 2. Design & UX Principles
- **Clean Public Navbar:** Sticky glassmorphic `72px` bar with brand logo + `SOFTWAVE • SOLUTIONS` (sea-green dot), section links, **slow 1.25s radial Light/Dark toggle**, and `Book Appointment ↗` CTA. **No Admin button and no USD/BDT switcher in the navbar.**
- **Low-Latency Architecture:** Vercel Functions pinned to **`sin1` (Singapore)**—co-located with Supabase **`ap-southeast-1`**—paired with React `cache()` auth deduplication, instant loading skeletons, and optimistic UI updates.
- **Interactive + SEO Dual Access:** Homepage visitors inspect Services & Case Studies in fast modals while search engines index dedicated `/services/[slug]` and `/work/[slug]` pages with JSON-LD and dynamic OG images.

## 3. Document Map
- [design.md](./design.md) — Complete UI/UX Design System, Color Tokens, Wireframes & Motion Spec (v2.3)
- [prd.md](./prd.md) — Complete functional & non-functional requirements (v2.3)
- [prd-analysis.md](./prd-analysis.md) — Evolution log & production hardening tracker (v2.3)
- [architecture.md](./architecture.md) — Next.js 15 + Supabase + Vercel `sin1` architecture (v2.3)
- [database.md](./database.md) — PostgreSQL 17 schema, RLS policies & `portfolio-media` Storage bucket (v2.3)
- [api-spec.md](./api-spec.md) — REST API & Storage upload contracts (v2.3)
- [dfd.md](./dfd.md) — Data Flow Diagrams (Context, Level 1, Level 2) (v2.3)
- [../requirement-validation.md](../requirement-validation.md) — Validation matrix & executed checks (v2.3)
- [prompt.md](./prompt.md) — Master reproducible build prompt (v2.3)
- [agent.md](./agent.md) — Coding agent guardrails & invariants (v2.3)
