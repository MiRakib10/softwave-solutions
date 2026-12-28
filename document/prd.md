# Product Requirements Document (PRD) — v2.1
## Softwave Solutions — Digital Engineering & AI Studio Platform

| Field | Details |
| :--- | :--- |
| **Version** | 2.1 (Live Production Release on Vercel `sin1` + Supabase `ap-southeast-1`) |
| **Live Production URL** | `https://softwave-solutions.vercel.app` (GitHub: `MiRakib10/softwave-solutions`) |
| **Target Stack** | Next.js 15 (App Router), TypeScript, Tailwind CSS v4, **Supabase** (PostgreSQL 17, Auth Email/Password, Storage `portfolio-media`, Realtime, RLS), `@supabase/ssr`, Vercel (`sin1`), Resend, Upstash Redis, Cloudflare Turnstile |
| **Document Map** | **This PRD is the source of truth for requirements.** [architecture.md](./architecture.md) owns technical design, [database.md](./database.md) owns Postgres/Storage/RLS schema, and [api-spec.md](./api-spec.md) owns API & Realtime contracts. |

### Changelog v2.0 → v2.1
- **Standardized Brand Name to `Softwave Solutions`** across Navbar (`SOFTWAVE • SOLUTIONS`), Footer, metadata, SEO JSON-LD, email templates, and live Supabase `public.site_settings`.
- **Upgraded Hero & Motion System:** Added kinetic flowing `SoftwaveWaveCanvas`, **Live Code-to-Product Hero Animation** (`SoftwaveHeroStage`, 5s auto-cycle with slow 1-char typing over ~4.2s), **Living Poster Icon Spotlights** (5s cycle + 3D mouse tilt), **Custom Interactive Cursor** (`CustomCursor`), and **slow 1.25s radial Navbar Theme Sweep**.
- **Executive Admin Panel Redesign (`SOFTWAVE • OS`) + Image Uploads:** Added Supabase Storage bucket `portfolio-media` (5 MB max, PNG/JPG/WebP/AVIF, admin-only RLS), drag-and-drop **Our Work & Pics CMS** (`/admin/work`), live **Services CMS** (`/admin/services`), **Site Settings CMS** (`/admin/settings`), **Lead Detail Stage Switcher & Internal Notes Composer**, **Pipeline Stage Breakdown Chart**, **`⌘K` Command Palette**, and responsive mobile drawer.
- **Production Auth & Latency Fixes:** Added server-side `POST /api/admin/login`, Vercel-aware CSRF origin matching, pinned Vercel Functions to **`sin1` (Singapore)** via `vercel.json`, wrapped `getCurrentAdmin()` in React `cache()`, preloaded Leads SSR, added `admin/loading.tsx` skeleton, and enabled optimistic `0ms` UI updates.

---

## 1. Summary & Scope

### 1.1 Product Vision
Softwave Solutions' production platform unites:
1. A high-contrast **Editorial Agency Website** (Obsidian `#0A0A0C` + Cyber-Lime `#C8FF3E` with slow 1.25s Light/Dark theme sweep), kinetic software-company animations, interactive modals, dedicated SEO pages, and inline consultation booking.
2. A **Supabase Realtime Live Chat Drawer** + WhatsApp quick contact.
3. A **High-Speed Executive Admin Workspace (`SOFTWAVE • OS` at `/admin`)** backed by Supabase Auth, PostgreSQL 17 RLS, and Supabase Storage (`portfolio-media`) for managing portfolio work with cover photos, leads, live chats, services, and company settings.

### 1.2 Target Users & Roles
| Role | Access |
| :--- | :--- |
| **Public Visitor** | Browses homepage, interactive modals, `/services/[slug]`, `/work/[slug]`, submits `#book` consultation requests (`POST /api/intake`), and starts live chats (`POST /api/chat/sessions`). |
| **`OWNER`** | Manual email/password sign-in at `/admin/login` (`POST /api/admin/login`). Full access to Dashboard, Leads CRM, Live Chat, Work & Pics CMS, Services CMS, Site Settings, and Admin Accounts. |
| **`ADMIN`** | Manual email/password sign-in. Manages Leads CRM, Live Chat (including 1-click Convert to Lead), Work & Pics CMS, Services CMS, and Site Settings. |
| **`EDITOR`** | Manages Work & Pics CMS (including image uploads to `portfolio-media`) and Services CMS only; blocked by RLS and server guards from reading Lead PII or Live Chat. |

---

## 2. Sitemap & Routes

### 2.1 Public Routes
| Route | Rendering | Purpose |
| :--- | :--- | :--- |
| `/` | ISR (5 min / on-demand tags) | Editorial homepage: Kinetic Softwave wave canvas, Live Code-to-Product Hero (5s cycle, slow 1-char typing), Interactive 2×4 AI/ML/Agentic AI Poster with 5s spotlight rings & 3D tilt, live metrics, `#C8FF3E` marquee, Services (`#services`) + modal, Engagement Models (`#about`), Filterable Case Studies (`#work`) + modal, Inline Booking (`#book`), Contact Footer (`#contact`). |
| `/services`, `/services/[slug]` | ISR | Dedicated SEO service index and detail pages with `Service` JSON-LD. |
| `/work`, `/work/[slug]` | ISR | Dedicated SEO portfolio pages with uploaded cover photos, sanitized Markdown, `CreativeWork` JSON-LD, and dynamic `/work/[slug]/opengraph-image`. |
| `/book`, `/book/confirmed/[code]` | Dynamic | Standalone booking route and HMAC-token-verified confirmation page. |
| `/privacy`, `/terms`, `/sitemap.xml`, `/robots.txt` | Static / Dynamic | Legal pages and crawler directives (`/admin` and `/api` disallowed). |

### 2.2 Protected Admin Routes (`/admin/*`)
| Route | Roles | Purpose |
| :--- | :--- | :--- |
| `/admin/login` | Public | Manual email & password login via server-side `POST /api/admin/login` (sets Supabase SSR cookies + hard redirect to `/admin`). |
| `/admin` | `OWNER`, `ADMIN`, `EDITOR` | Executive dashboard: Welcome control banner, KPI cards, live visual **Our Work Showcase** thumbnails, Recent Leads & Bookings, and **Pipeline Stage Breakdown** funnel chart. |
| `/admin/leads`, `/admin/leads/[id]` | `OWNER`, `ADMIN` | Server-preloaded Leads CRM (Table + Kanban, instant client search/filter, optimistic `0ms` stage dropdown, manual lead, formula-safe CSV export) + Lead Detail with interactive Stage Pills, **Internal Notes Composer**, and WhatsApp follow-up. |
| `/admin/chat` | `OWNER`, `ADMIN` | Live Supabase Realtime chat inbox with unread badges, instant reply, and 1-click **Convert to Lead** (`LIVE_CHAT`). |
| `/admin/work` | `OWNER`, `ADMIN`, `EDITOR` | Visual **Our Work & Pics CMS**: drag-and-drop cover image upload to Supabase Storage (`portfolio-media`), live preview, external URL & 6 backdrop presets, Add/Edit/Delete modals, optimistic Publish/Draft toggle, and 1-click **Copy Live Link**. |
| `/admin/services` | `OWNER`, `ADMIN`, `EDITOR` | Interactive Services CMS (Add, Edit, Publish/Hide live on Supabase). |
| `/admin/settings` | `OWNER`, `ADMIN` | Interactive Global Brand & Contact form + Widget toggles (`WhatsApp`, `Live Chat`) + Admin Accounts viewer (`OWNER`). |

---

## 3. Functional Requirements

### FR-1 Navbar, Slow Theme Sweep & Motion Identity
- **FR-1.1 Clean Glassmorphic Sticky Navbar (`72px`):** Displays `public/images/logo-name.png` + `SOFTWAVE • SOLUTIONS` (lime dot), section links (`Services`, `Engagement`, `Work`, `Book Call`, `Contact`), **Light/Dark Theme Toggle**, and `Book Appointment ↗` (`btn-accent`). **Must NOT display Admin or USD/BDT controls in the navbar.**
- **FR-1.2 Slow Cinematic Theme Switch (`1.25s`):** Clicking the navbar theme toggle expands a smooth **1.25-second radial View Transition color wave** from the exact button coordinates across the viewport (with a universal `1.25s` CSS cross-fade `.theme-transitioning` fallback, `360°` icon spin, and `localStorage` persistence).
- **FR-1.3 Kinetic Softwave Hero, Code-to-Product & Living Poster:**
  - `SoftwaveWaveCanvas`: multi-layered pointer-reactive cyber-lime/cyan signal waves.
  - `SoftwaveHeroStage`: auto-cycles every **5 seconds** across 4 blueprints (*Web & SaaS*, *Agentic AI*, *ML & Deep Learning*, *Mobile & Cloud*); live-types syntax-highlighted code 1 char at a time over ~4.2s while firing energy conduits into 3 lighting architecture blocks.
  - Framed 2×4 Studio Poster (`public/images/cover-softwave.png`) with 5s auto-rotating glowing icon target rings, 3D mouse tilt, and interactive 4-dot HUD.
- **FR-1.4 Custom Interactive Cursor (`CustomCursor`):** Desktop pointer dot + spring-lagged ring + ambient aura + morphing labels (`BOOK`, `WORK`, `CODE`, `EXPLORE`, `VIEW`, `THEME`) + click ripple (disabled on touchscreens and `prefers-reduced-motion`).

### FR-2 Services & Engagement Models
- **FR-2.1 Services Grid (`#services`):** Numbered (`01`..`0N`) `.surface-card` grid synced from Supabase `public.services` with interactive Service Detail Modal and `/services/[slug]` SEO route.
- **FR-2.2 Engagement Models (`#about`):** 3 B2B models (`Dedicated Dev Squad`, `Fixed-Scope MVP`, `AI & Modernization Sprint`) pre-selecting `#book`, plus Core Engineering Stack chips.

### FR-3 Case Studies, Photo Uploads & SEO
- **FR-3.1 Filterable Showcase (`#work`):** Displays published `public.case_studies` with uploaded Supabase Storage cover photos (or editorial gradient presets), live category filter pills, `#C8FF3E` impact badges, interactive Case Study Detail Modal, and `/work/[slug]` SEO route.
- **FR-3.2 Direct Image Upload (`portfolio-media`):** Admins upload `PNG`, `JPEG`, `WebP`, or `AVIF` images (max 5 MB; SVG rejected) via `POST /api/admin/uploads/work-image` straight to Supabase Storage. Replacing or deleting a project automatically removes the old object from Storage.
- **FR-3.3 Sanitized Markdown & Metadata:** `react-markdown` + `rehype-sanitize` (zero raw HTML) + dynamic `/work/[slug]/opengraph-image.tsx`.

### FR-4 Consultation Booking (`#book` & `POST /api/intake`)
- Collects Name, Company, Email, Phone/WhatsApp, Service, Budget, Preferred Date, Meeting Mode, BST Time Slot Pills, Project Brief, and Privacy Consent. Validates with Zod `.strict()`, enforces Upstash Redis IP rate limit (5/hr) + Turnstile, normalizes USD/BDT budgets, inserts into `public.leads` with 6-char `SW-XXXXXX` code, dispatches optional Resend email, and renders inline confirmation.

### FR-5 Manual Admin Authentication, RBAC & Speed
- **FR-5.1 Server-Side Manual Login (`POST /api/admin/login`):** Authenticates via Supabase `signInWithPassword`, verifies an active `public.admin_users` record inside the same request, sets Supabase SSR auth cookies cleanly on the response, and hard-navigates to `/admin`.
- **FR-5.2 Deduplicated RBAC & Vercel CSRF:** `getCurrentAdmin()` is memoized per request via React `cache()`. `verifyCsrfOrigin()` allows same-origin requests matching `x-forwarded-host`, `host`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, or `NEXT_PUBLIC_SITE_URL`.
- **FR-5.3 Command Palette (`⌘K`) & Instant UX:** `AdminShell` provides a global `⌘K` / `Ctrl+K` quick-action palette, responsive mobile drawer, instant `admin/loading.tsx` skeleton, and optimistic `0ms` stage/publish toggles.

### FR-6 Leads CRM & Real-Time Visitor Chat
- **FR-6.1 Leads CRM (`/admin/leads`, `/admin/leads/[id]`):** Server-preloaded leads, instant search/stage filtering, Table + Kanban views, optimistic stage updates, manual lead creation, formula-safe CSV export, Lead Detail interactive stage pills, internal notes (`POST /api/admin/leads/[id]/notes`), and click-to-WhatsApp follow-up.
- **FR-6.2 Live Chat (`FloatingWidgets` & `/admin/chat`):** Controlled by `site_settings.show_live_chat_widget`, powered by Supabase Realtime (`postgres_changes` + Broadcast `chat:<id>`) with unread badges and idempotent 1-click **Convert to Lead** (`LIVE_CHAT`).

---

## 4. Non-Functional Requirements
- **Performance & Low Latency:** Vercel Functions pinned to **`sin1` (Singapore)** via `vercel.json` to co-locate with Supabase `ap-southeast-1`; React `cache()` auth deduplication; ISR tag revalidation (`revalidateCaseStudies`, `revalidateServices`, `revalidateSiteSettings`) + `revalidatePath`.
- **Security:** RLS on all 9 `public` tables + `storage.objects` (`portfolio-media`); publishable key only (`sb_publishable_...`, never `service_role` in browser); no `auth.role()` or `user_metadata` in RLS; SVG uploads blocked; CSV formula escaping; CSP allowing `https://*.supabase.co` & `wss://*.supabase.co`.
- **Verification:** `npx tsc --noEmit`, `npm test`, `npm run build`, Supabase `get_advisors`, and live Vercel `/api/health` + `/api/admin/login` smoke checks must pass.
