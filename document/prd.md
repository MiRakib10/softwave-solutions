# Product Requirements Document (PRD) — v2.3
## Softwave Solutions — Digital Engineering & AI Studio Platform

| Field | Details |
| :--- | :--- |
| **Version** | 2.3 (Live Production Release on Vercel `sin1` + Supabase `ap-southeast-1`) |
| **Live Production URL** | `https://softwave-solutions.vercel.app` (GitHub: `MiRakib10/softwave-solutions`) |
| **Target Stack** | Next.js 15 (App Router), TypeScript, Tailwind CSS v4, **Supabase** (PostgreSQL 17, Auth Email/Password, Storage `portfolio-media`, RLS), `@supabase/ssr`, Vercel (`sin1`), Resend, Upstash Redis, Cloudflare Turnstile |
| **Document Map** | **This PRD is the source of truth for requirements.** [design.md](./design.md) owns UI/UX & visual tokens, [architecture.md](./architecture.md) owns technical design, [database.md](./database.md) owns Postgres/Storage/RLS schema, and [api-spec.md](./api-spec.md) owns API contracts. |

### Changelog v2.2 → v2.3
- **Production Booking Reliability Fix (`POST /api/intake`):** Resolved production `"Bot verification failed."` blocker by making Turnstile verification gracefully allow client tokens until real `TURNSTILE_SECRET_KEY` + `NEXT_PUBLIC_TURNSTILE_SITE_KEY` are configured, added a deterministic fallback secret in `signConfirmationToken()`, enforced same-origin CSRF origin validation, resolved production `confirmationUrl` dynamically, and normalized local BD (`01XXXXXXXXX` → `+8801XXXXXXXXX`) & international phone numbers so booked phone numbers never drop.
- **Direct Client Outreach Across Admin CRM (Call Direct, WhatsApp & Email):** Added client **Phone / WhatsApp** display and 1-click **Call Direct (`tel:`)**, **WhatsApp (`wa.me` pre-filled)**, and **Send Email (`mailto:` pre-filled with ref code & greeting)** actions across `/admin` (Recent Leads), `/admin/leads` (Contact & Quick Actions table column + Kanban cards + phone search + Manual Lead phone input), and `/admin/leads/[id]` (header action bar + dedicated Phone/WhatsApp, Email, and Company cards).

### Changelog v2.1 → v2.2
- **Logo-Aligned Sea-Green & Ocean-Blue Dual Theme:** Replaced all legacy cyber-lime (`#C8FF3E`) accents across public & admin surfaces with **Sea-Green (`#18E0C0`)** & **Ocean-Blue (`#22B8F6`)** on Obsidian-Navy (`#070B12`), plus full WCAG-compliant **Light Mode** (`#F4F8FC` canvas, Deep Sea-Teal `#0A8A7D`, Ocean-Blue `#0284C7`, `.always-dark` frame isolation).
- **Streamlined Animated 3×3 Poster Hero (4-Second Cycle):** Removed the top code-typing editor; elevated the animated **3×3 Capabilities Poster** (`public/images/cover-softwave.png`) into the Hero right showcase with **Digital Marketing** added as the 9th capability, synchronized **4-second (`4000ms`)** headline + poster spotlight transitions, 3D tilt, and scanline beam.
- **Futuristic Technology Digital Abstract Background:** Added full-viewport `AmbientBackdrop.tsx` (3D perspective cyber-grid horizon, 45°/90° circuit traces with racing pulses, rotating holographic HUD rings, floating hexagons, abstract digital mesh, fiber-optic light streaks, aurora halos) layered harmoniously with the upgraded Hero `SoftwaveWaveCanvas.tsx` (wave ribbons, traveling packets, neural constellation links, sonar ripples).
- **Removed Live Chat → Upgraded WhatsApp "Free Consultation" CTA:** Removed the floating Live Chat widget/drawer and Admin Live Chat sidebar/KPI/settings toggles (`show_live_chat_widget = false` in `public.site_settings`), replacing it with a prominent **WhatsApp "Free Consultation"** floating button featuring the official green WhatsApp logo SVG (`#25D366`) and pre-filled consultation template.
- **Authored UI/UX Specification:** Created [design.md](./design.md) documenting the complete design system, color tokens, wireframes, and motion choreography.

---

## 1. Summary & Scope

### 1.1 Product Vision
Softwave Solutions' production platform unites:
1. A high-contrast **Editorial Agency Website** powered by Softwave's **Sea-Green & Ocean-Blue** dual theme (with slow 1.25s radial Light/Dark theme sweep), **Futuristic Technology Digital Abstract Background**, **4-second Animated 3×3 Poster Hero**, interactive modals, dedicated SEO pages, and inline consultation booking.
2. Direct **WhatsApp "Free Consultation"** conversion with the official WhatsApp logo.
3. A **High-Speed Executive Admin Workspace (`SOFTWAVE • OS` at `/admin`)** backed by Supabase Auth, PostgreSQL 17 RLS, and Supabase Storage (`portfolio-media`) for managing portfolio work with cover photos, leads, services, and company settings.

### 1.2 Target Users & Roles
| Role | Access |
| :--- | :--- |
| **Public Visitor** | Browses homepage, interactive modals, `/services/[slug]`, `/work/[slug]`, submits `#book` consultation requests (`POST /api/intake`), and opens direct WhatsApp Free Consultation (`wa.me`). |
| **`OWNER`** | Manual email/password sign-in at `/admin/login` (`POST /api/admin/login`). Full access to Dashboard, Leads CRM, Work & Pics CMS, Services CMS, Site Settings, and Admin Accounts. |
| **`ADMIN`** | Manual email/password sign-in. Manages Leads CRM, Work & Pics CMS, Services CMS, and Site Settings. |
| **`EDITOR`** | Manages Work & Pics CMS (including image uploads to `portfolio-media`) and Services CMS only; blocked by RLS and server guards from reading Lead PII. |

---

## 2. Sitemap & Routes

### 2.1 Public Routes
| Route | Rendering | Purpose |
| :--- | :--- | :--- |
| `/` | ISR (5 min / on-demand tags) | Editorial homepage: Futuristic digital abstract backdrop + Hero kinetic wave canvas, 4s rotating Hero Stage + Animated 3×3 Poster (9 capabilities incl. Digital Marketing), live metrics, sea-green/ocean-blue marquee, Services (`#services`) + modal, Engagement Models (`#about`), Filterable Case Studies (`#work`) + modal, Inline Booking (`#book`), Contact Footer (`#contact`), and floating WhatsApp "Free Consultation" button. |
| `/services`, `/services/[slug]` | ISR | Dedicated SEO service index and detail pages with `Service` JSON-LD. |
| `/work`, `/work/[slug]` | ISR | Dedicated SEO portfolio pages with uploaded cover photos, sanitized Markdown, `CreativeWork` JSON-LD, and dynamic `/work/[slug]/opengraph-image`. |
| `/book`, `/book/confirmed/[code]` | Dynamic | Standalone booking route and HMAC-token-verified confirmation page. |
| `/privacy`, `/terms`, `/sitemap.xml`, `/robots.txt` | Static / Dynamic | Legal pages and crawler directives (`/admin` and `/api` disallowed). |

### 2.2 Protected Admin Routes (`/admin/*`)
| Route | Roles | Purpose |
| :--- | :--- | :--- |
| `/admin/login` | Public | Manual email & password login via server-side `POST /api/admin/login` (sets Supabase SSR cookies + hard redirect to `/admin`). |
| `/admin` | `OWNER`, `ADMIN`, `EDITOR` | Executive dashboard: Welcome control banner, KPI cards (`New Leads`, `Active Pipeline`, `Published Work`), live visual **Our Work Showcase** thumbnails, Recent Leads & Bookings (with Phone/WhatsApp + 1-click Call Direct / WhatsApp / Email pills), and **Pipeline Stage Breakdown** funnel chart. |
| `/admin/leads`, `/admin/leads/[id]` | `OWNER`, `ADMIN` | Server-preloaded Leads CRM (Table + Kanban with **Contact & Quick Actions** for Call Direct, WhatsApp & Email, phone search, optimistic `0ms` stage dropdown, manual lead with phone input, formula-safe CSV export) + Lead Detail with header **Call Direct / WhatsApp / Send Email** buttons, dedicated Phone/WhatsApp/Email/Company cards, interactive Stage Pills, and **Internal Notes Composer**. |
| `/admin/work` | `OWNER`, `ADMIN`, `EDITOR` | Visual **Our Work & Pics CMS**: drag-and-drop cover image upload to Supabase Storage (`portfolio-media`), live preview, external URL & 6 backdrop presets, Add/Edit/Delete modals, optimistic Publish/Draft toggle, and 1-click **Copy Live Link**. |
| `/admin/services` | `OWNER`, `ADMIN`, `EDITOR` | Interactive Services CMS (Add, Edit, Publish/Hide live on Supabase). |
| `/admin/settings` | `OWNER`, `ADMIN` | Interactive Global Brand & Contact form + WhatsApp Free Consultation configuration + Admin Accounts viewer (`OWNER`). |

---

## 3. Functional Requirements

### FR-1 Navbar, Dual Theme, Futuristic Backdrop & Motion Identity
- **FR-1.1 Clean Glassmorphic Sticky Navbar (`72px`):** Displays `public/images/logo-name.png` + `SOFTWAVE • SOLUTIONS` (sea-green dot), section links (`Services`, `Engagement`, `Work`, `Book Call`, `Contact`), **Light/Dark Theme Toggle**, and `Book Appointment ↗` (`btn-accent`). **Must NOT display Admin or USD/BDT controls in the navbar.**
- **FR-1.2 Slow Cinematic Dual-Theme Sweep (`1.25s`):** Clicking the navbar theme toggle expands a smooth **1.25-second radial View Transition color wave** across Dark (Obsidian-Navy `#070B12` + `#18E0C0` / `#22B8F6`) and Light (Arctic-White `#F4F8FC` + `#0A8A7D` / `#0284C7`) modes, preserving `.always-dark` frames, with a `1.25s` `.theme-transitioning` fallback and `localStorage` persistence.
- **FR-1.3 Futuristic Digital Abstract Background & Hero Wave Layer:**
  - `AmbientBackdrop`: site-wide fixed canvas rendering receding 3D perspective cyber-grid horizon, 45°/90° digital circuit traces with racing luminous pulses, counter-rotating holographic HUD rings, floating hexagons, abstract digital mesh, fiber-optic light streaks, and drifting aurora orbs.
  - `SoftwaveWaveCanvas`: Hero 4-ribbon pointer-reactive wave canvas with traveling energy packets, neural constellation links, magnetic cursor tethers, and sonar ripples.
- **FR-1.4 Synchronized 4-Second Poster Hero (`SoftwaveHeroStage`):** Auto-cycles every **4 seconds (`4000ms`)** across 4 capability pillars (*Web & SaaS*, *AI & Agentic*, *ML & Cloud*, *Mobile & Growth*), synchronizing the left rotating headline + progress pills with glowing spotlight rings over the animated right-column **3×3 Poster** (`public/images/cover-softwave.png` including **Digital Marketing**), 3D tilt, scanline shimmer, and 4-dot HUD.
- **FR-1.5 Custom Interactive Cursor (`CustomCursor`):** Desktop pointer dot + spring-lagged ring + ambient aura + morphing labels (`BOOK`, `WORK`, `EXPLORE`, `VIEW`, `THEME`) + click ripple (disabled on touchscreens and `prefers-reduced-motion`).

### FR-2 Services & Engagement Models
- **FR-2.1 Services Grid (`#services`):** Numbered (`01`..`0N`) `.surface-card` grid synced from Supabase `public.services` with interactive Service Detail Modal and `/services/[slug]` SEO route.
- **FR-2.2 Engagement Models (`#about`):** 3 B2B models (`Dedicated Dev Squad`, `Fixed-Scope MVP`, `AI & Modernization Sprint`) pre-selecting `#book`, plus Core Engineering Stack chips.

### FR-3 Case Studies, Photo Uploads & SEO
- **FR-3.1 Filterable Showcase (`#work`):** Displays published `public.case_studies` with uploaded Supabase Storage cover photos (or editorial gradient presets), live category filter pills, sea-green impact badges, interactive Case Study Detail Modal, and `/work/[slug]` SEO route.
- **FR-3.2 Direct Image Upload (`portfolio-media`):** Admins upload `PNG`, `JPEG`, `WebP`, or `AVIF` images (max 5 MB; SVG rejected) via `POST /api/admin/uploads/work-image` straight to Supabase Storage. Replacing or deleting a project automatically removes the old object from Storage.
- **FR-3.3 Sanitized Markdown & Metadata:** `react-markdown` + `rehype-sanitize` (zero raw HTML) + dynamic `/work/[slug]/opengraph-image.tsx`.

### FR-4 Consultation Booking (`#book`) & WhatsApp Free Consultation
- **FR-4.1 Inline Booking (`POST /api/intake`):** Collects Name, Company, Email, Phone/WhatsApp (auto-normalizing local BD `01XXXXXXXXX` → `+8801XXXXXXXXX` and clean international formats), Service, Budget, Preferred Date, Meeting Mode, BST Time Slot Pills, Project Brief, and Privacy Consent. Validates with Zod `.strict()`, same-origin CSRF check, optional Upstash Redis IP rate limit (5/hr), graceful Turnstile verification (active when both keys are configured), normalizes USD/BDT budgets, inserts into `public.leads` with 6-char `SW-XXXXXX` code, signs deterministic confirmation tokens, dispatches optional Resend email, and renders inline confirmation.
- **FR-4.2 Floating WhatsApp "Free Consultation" Button (`FloatingWidgets`):** Live Chat removed. Displays a single high-conversion floating WhatsApp button featuring the official green WhatsApp logo SVG (`#25D366`), pulsing online indicator, and **"Free Consultation"** CTA pre-filled from `site_settings.whatsapp_template`.

### FR-5 Manual Admin Authentication, RBAC & Speed
- **FR-5.1 Server-Side Manual Login (`POST /api/admin/login`):** Authenticates via Supabase `signInWithPassword`, verifies an active `public.admin_users` record inside the same request, sets Supabase SSR auth cookies cleanly on the response, and hard-navigates to `/admin`.
- **FR-5.2 Deduplicated RBAC & Vercel CSRF:** `getCurrentAdmin()` is memoized per request via React `cache()`. `verifyCsrfOrigin()` allows same-origin requests matching `x-forwarded-host`, `host`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, or `NEXT_PUBLIC_SITE_URL`.
- **FR-5.3 Command Palette (`⌘K`) & Instant UX:** `AdminShell` provides a global `⌘K` / `Ctrl+K` quick-action palette, responsive mobile drawer, instant `admin/loading.tsx` skeleton, and optimistic `0ms` stage/publish toggles.

### FR-6 Leads CRM & Direct Outreach (`/admin/leads`, `/admin/leads/[id]`)
- Server-preloaded leads with instant search across ref code, name, email, **phone**, and company; Table + Kanban views; **Contact & Quick Actions** with 1-click **Call Direct (`tel:`)**, **WhatsApp (`wa.me` pre-filled)**, and **Send Email (`mailto:` pre-filled)** across Dashboard, Table, Kanban, and Lead Detail; optimistic stage updates; manual lead creation (including Phone/WhatsApp); formula-safe CSV export; and Lead Detail interactive stage pills + internal notes (`POST /api/admin/leads/[id]/notes`).

---

## 4. Non-Functional Requirements
- **Performance & Low Latency:** Vercel Functions pinned to **`sin1` (Singapore)** via `vercel.json` to co-locate with Supabase `ap-southeast-1`; React `cache()` auth deduplication; hidden-tab canvas pause (`visibilitychange`); ISR tag revalidation (`revalidateCaseStudies`, `revalidateServices`, `revalidateSiteSettings`) + `revalidatePath`.
- **Security:** RLS on all 9 `public` tables + `storage.objects` (`portfolio-media`); publishable key only (`sb_publishable_...`, never `service_role` in browser); no `auth.role()` or `user_metadata` in RLS; SVG uploads blocked; CSV formula escaping; CSP allowing `https://*.supabase.co` & `wss://*.supabase.co`.
- **Accessibility:** Full `prefers-reduced-motion` support across all CSS and Canvas animations; WCAG AA/AAA contrast in both Dark and Light modes.
- **Verification:** `npx tsc --noEmit`, `npm test`, `npm run build`, Supabase `get_advisors`, and live Vercel `/api/health` + `/api/admin/login` smoke checks must pass.
