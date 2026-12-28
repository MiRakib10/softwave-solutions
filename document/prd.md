# Product Requirements Document (PRD) — v2.0
## Softwave Solution — Digital Engineering & AI Studio Platform

| Field | Details |
| :--- | :--- |
| **Version** | 2.0 (supersedes v1.1 MongoDB/Auth.js draft) |
| **Status** | Implemented & Verified Locally against Live Supabase (`softwave-solution`) |
| **Target Stack** | Next.js 15 (App Router), TypeScript, Tailwind CSS v4, **Supabase** (PostgreSQL 17, Auth Email/Password, Realtime, RLS), `@supabase/ssr`, Resend, Upstash Redis, Cloudflare Turnstile |
| **Document Map** | **This PRD is the source of truth for requirements.** [architecture.md](./architecture.md) owns technical design, [database.md](./database.md) owns Postgres/RLS schema, and [api-spec.md](./api-spec.md) owns API & Realtime contracts. |

### Changelog v1.1 → v2.0
- **Migrated from MongoDB Atlas + Auth.js Google SSO + separate Socket.IO server to Supabase** (PostgreSQL 17 + Row-Level Security + Manual Email/Password Auth + Supabase Realtime).
- **Adopted Liko-inspired Obsidian (`#0A0A0C`) + Charcoal (`#111115`) + Cyber-Lime (`#C8FF3E`) theme** with a Light/Dark toggle (`html.dark` / `html.light`), `Space Grotesk` + `Inter` + `JetBrains Mono` typography, and interactive homepage modals alongside SEO routes.
- **Cleaned up public Navbar:** Removed `Admin` and `USD / BDT` switcher from the navbar; admin sign-in stays accessible at `/admin/login` and via the subtle footer link.
- **Updated Studio Poster:** Added **ML & Deep Learning**, **AI Solutions**, and **Agentic AI** to `public/images/cover-softwave.png` (2×4 icon grid) and hero marquee.

---

## 1. Summary & Scope

### 1.1 Product Vision
Softwave Solution's unified flagship combines:
1. A high-contrast **Editorial Agency Website** (dark-first Obsidian + Cyber-Lime, light-mode toggleable) featuring capabilities, engagement models, filterable case studies, interactive modals, dedicated SEO pages, and inline consultation booking.
2. A **Supabase Realtime Live Chat Drawer** + WhatsApp quick contact.
3. A **Manual-Login Admin Workspace (`/admin`)** backed by Supabase Auth & PostgreSQL RLS for managing leads, live chat conversations, case studies, services, and company settings.

### 1.2 Target Users & Roles
| Role | Access |
| :--- | :--- |
| **Public Visitor** | Browses homepage, interactive modals, `/services/[slug]`, `/work/[slug]`, submits `#book` consultation requests (`POST /api/intake`), and starts live chats (`POST /api/chat/sessions`). |
| **`OWNER`** | Manual email/password sign-in at `/admin/login`. Full access to Dashboard, Leads CRM, Live Chat, CMS, Settings, and Admin Users. |
| **`ADMIN`** | Manual email/password sign-in. Manages Leads CRM, Live Chat (including Convert to Lead), CMS, and Site Settings. |
| **`EDITOR`** | Manages Case Studies & Services CMS only; blocked by RLS and server guards from reading Lead PII or Live Chat. |

---

## 2. Sitemap & Routes

### 2.1 Public Routes
| Route | Rendering | Purpose |
| :--- | :--- | :--- |
| `/` | ISR (5 min / on-demand tags) | Complete editorial homepage: Hero + updated AI/ML/Agentic AI poster + live metrics, `#C8FF3E` marquee, Services (`#services`) + detail modal, Engagement Models (`#about`), Filterable Case Studies (`#work`) + detail modal, Inline Booking (`#book`), Contact Footer (`#contact`). |
| `/services`, `/services/[slug]` | ISR | Dedicated SEO service index and detail pages with `Service` JSON-LD. |
| `/work`, `/work/[slug]` | ISR | Dedicated SEO portfolio pages with sanitized Markdown, `CreativeWork` JSON-LD, and dynamic `/work/[slug]/opengraph-image`. |
| `/book`, `/book/confirmed/[code]` | Dynamic | Standalone booking route and HMAC-token-verified confirmation page. |
| `/privacy`, `/terms`, `/sitemap.xml`, `/robots.txt` | Static / Dynamic | Legal pages and crawler directives (`/admin` and `/api` disallowed). |

### 2.2 Protected Admin Routes (`/admin/*`)
| Route | Roles | Purpose |
| :--- | :--- | :--- |
| `/admin/login` | Public | Manual email & password login via Supabase Auth (`signInWithPassword`). |
| `/admin` | `OWNER`, `ADMIN`, `EDITOR` | Obsidian/Lime dashboard overview: New Leads, Open Live Chats, USD Pipeline, Needs Review, Published Work/Services, Recent Leads. |
| `/admin/leads`, `/admin/leads/[id]` | `OWNER`, `ADMIN` | Leads CRM (Table + Kanban toggle, search, stage dropdown, manual lead modal, formula-safe CSV export, detail timeline, WhatsApp follow-up). |
| `/admin/chat` | `OWNER`, `ADMIN` | Live Supabase Realtime chat inbox with unread badges, instant reply, and 1-click **Convert to Lead** (`LIVE_CHAT`). |
| `/admin/work`, `/admin/services`, `/admin/settings` | Role-scoped | Live Supabase CMS tables and company/team configuration. |

---

## 3. Functional Requirements

### FR-1 Navbar, Theme & Visual Identity
- **FR-1.1 Glassmorphic Sticky Navbar (`72px`):** Displays `public/images/logo-name.png` + `SOFTWAVE • SOLUTION` (lime dot), section links (`Services`, `Engagement`, `Work`, `Book Call`, `Contact`), **Light/Dark Theme Toggle**, and `Book Appointment ↗` (`btn-accent`). **Must NOT display Admin or USD/BDT currency controls in the navbar.**
- **FR-1.2 Dual Theme:** Dark Obsidian (`#0A0A0C`) default with CSS variable switching to crisp Light (`#F7F7F3`) mode.
- **FR-1.3 Editorial Hero & Poster:** Dot-grid background + ambient `#C8FF3E` glow, pulsing availability status pill, oversized `Space Grotesk` headline, dual CTAs, framed `public/images/cover-softwave.png` (2×4 grid including **ML & Deep Learning**, **AI Solutions**, **Agentic AI**), 4-column live metric bar, and infinite `#C8FF3E` marquee.

### FR-2 Services & Engagement Models
- **FR-2.1 Services Grid (`#services`):** Numbered (`01`..`0N`) `.surface-card` grid synced from Supabase `public.services`. Clicking a card opens an interactive **Service Detail Modal** with deliverables, tech tags, "Book This Service" scroll-and-preselect action, and "Full Page ↗" SEO link (`/services/[slug]`).
- **FR-2.2 Engagement Models (`#about`):** 3 structured B2B models (`Dedicated Dev Squad`, `Fixed-Scope MVP` *Most Popular*, `AI & Modernization Sprint`) pre-selecting service/model on `#book`, followed by the Core Engineering Stack pill row.

### FR-3 Case Studies & SEO
- **FR-3.1 Filterable Showcase (`#work`):** Displays published `public.case_studies` with live category filter pills (auto-hiding empty categories), editorial cover presets (`.cover-cyber-lime`, `.cover-midnight-blue`, `.cover-obsidian-grid`, `.cover-emerald-flow`, `.cover-violet-nova`, `.cover-amber-pulse`), `#C8FF3E` impact badges, and an interactive **Case Study Detail Modal** + full SEO page (`/work/[slug]`).
- **FR-3.2 Sanitized Markdown & Metadata:** All Markdown renders via `react-markdown` + `rehype-sanitize` (zero raw HTML); dynamic OG images generated at `/work/[slug]/opengraph-image.tsx`.

### FR-4 Consultation Booking (`#book` & `POST /api/intake`)
- **FR-4.1 Inline Booking Card:** Collects Name, Company, Email, Phone/WhatsApp, Service (live Supabase dropdown), Estimated Budget, Preferred Date, Meeting Mode (`Google Meet`, `Zoom`, `In-Person Dhaka`, `WhatsApp Call`), **Time Slot Pill Buttons (BST)**, Project Brief, and Privacy Consent.
- **FR-4.2 Persistence & Security:** Validates with Zod `.strict()`, enforces Upstash Redis IP rate limit (5/hr) + Turnstile check, normalizes USD/BDT budgets via `site_settings.bdt_per_usd_rate`, inserts into Supabase `public.leads` with unambiguous 6-char `reference_code` (`SW-XXXXXX`), dispatches optional Resend notifications, and renders an inline **Success Confirmation Card** (plus signed `/book/confirmed/[code]?token=` URL).

### FR-5 Manual Admin Authentication & RBAC
- **FR-5.1 Manual Email/Password Login:** `/admin/login` authenticates against Supabase Auth (`signInWithPassword`) and verifies an active row in `public.admin_users` (`is_active = true`).
- **FR-5.2 Session Refresh & Enforcement:** `src/middleware.ts` refreshes Supabase SSR cookies on `/admin/*` and `/api/admin/*`. Every admin page and API handler enforces `requireAdminPage()` / `requireAdminApi()`, CSRF `Origin` checks on writes, and Postgres Row-Level Security (`private.has_admin_role()`).

### FR-6 Leads CRM (`/admin/leads`)
- Search by code/name/email/company, filter by stage (`NEW`, `QUALIFIED`, `CALL_BOOKED`, `PROPOSAL_SENT`, `WON`, `LOST`), toggle **Table / Kanban**, create manual leads (`source = 'MANUAL'`), update stages (auto-appending `STAGE_CHANGE` to `lead_activities`), export formula-sanitized CSV, and click-to-WhatsApp follow-up.

### FR-7 Real-Time Visitor Chat (Supabase Realtime)
- **FR-7.1 Public Live Chat Drawer:** Controlled by `site_settings.show_live_chat_widget`. Visitors submit Name + Email (optional initial message) via `POST /api/chat/sessions` (Turnstile + Redis 5/hr/IP), creating a row in `public.chat_conversations` and subscribing to Supabase Realtime broadcast channel `chat:<conversation_id>`.
- **FR-7.2 Admin Live Inbox (`/admin/chat`):** `OWNER` and `ADMIN` subscribe to `postgres_changes` on `chat_conversations` and `chat_messages`, reply in real time (persisted + broadcast to visitor), clear unread counters, and convert any chat into a CRM lead (`source = 'LIVE_CHAT'`) in one click.

---

## 4. Non-Functional Requirements
- **Security:** RLS enabled on every `public` table; publishable key only (`sb_publishable_...`, never `service_role` in browser); no `auth.role()` or `user_metadata` in RLS; `react-markdown` + `rehype-sanitize`; CSV formula escaping; CSP allowing `https://*.supabase.co` & `wss://*.supabase.co`.
- **Performance & SEO:** Public routes served via Next.js ISR (`revalidateTag`); dynamic `sitemap.xml` & `robots.txt`; cookie-less Vercel Web Analytics + `sessionStorage` UTM capture.
- **Verification:** `npx tsc --noEmit`, `npm test`, `npm run build`, and Supabase `get_advisors` (`security` + `performance`) must pass cleanly.
