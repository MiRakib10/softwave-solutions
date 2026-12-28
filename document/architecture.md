# System Architecture — v2.1
## Softwave Solutions — Next.js 15 + Supabase + Vercel `sin1` Production Stack

| Field | Details |
| :--- | :--- |
| **Version** | 2.1 (Live Production Architecture — `https://softwave-solutions.vercel.app`) |
| **GitHub Repo** | `MiRakib10/softwave-solutions` (`main` auto-deploys to Vercel Production) |
| **Live Supabase Project** | `softwave-solution` (`muximrqhwuahkpxootrf`, region `ap-southeast-1` Singapore, PostgreSQL 17) |
| **Vercel Function Region** | **`sin1` (Singapore)** via `vercel.json` — co-located with Supabase `ap-southeast-1` (~8ms DB RTT) |

---

## 1. High-Level Topology

```mermaid
flowchart LR
  subgraph Client["Browser (Public & Admin OS)"]
    UI["Next.js App Router UI<br/>Obsidian/Lime + Slow 1.25s Theme Sweep<br/>Code-to-Product Hero + Custom Cursor"]
    AdminUI["SOFTWAVE OS Admin (/admin/*)<br/>Work & Pics CMS • Cmd+K • CRM • Chat"]
  end

  subgraph Vercel["Vercel Production — Region sin1 (Singapore)"]
    MW["src/middleware.ts<br/>Fast-path Cookie Session Refresh"]
    SSR["Next.js 15 Server Components & ISR<br/>React cache() getCurrentAdmin()"]
    API["Next.js Route Handlers (/api/*)<br/>/api/admin/login • /api/admin/work<br/>/api/admin/uploads/work-image • /api/intake"]
  end

  subgraph Supabase["Supabase — ap-southeast-1 (Singapore)"]
    Auth["Supabase Auth<br/>Email/Password Manual Login"]
    PG[("PostgreSQL 17 + RLS<br/>9 public tables + private.has_admin_role")]
    Storage[("Supabase Storage<br/>portfolio-media bucket (5 MB, Admin RLS)")]
    RT["Supabase Realtime<br/>postgres_changes + Broadcast chat:<id>"]
  end

  subgraph Aux["Optional Edge Integrations"]
    Turnstile["Cloudflare Turnstile"]
    Redis["Upstash Redis Rate Limit"]
    Resend["Resend Transactional Email"]
  end

  UI -->|"HTTPS ISR / API"| SSR
  UI -->|"POST /api/intake & /api/chat/sessions"| API
  UI <-->|"WSS Broadcast"| RT
  AdminUI -->|"POST /api/admin/login & CRUD"| API
  AdminUI -->|"multipart/form-data (5 MB)"| API
  AdminUI <-->|"WSS postgres_changes"| RT

  MW --> SSR
  SSR -->|"~8ms sin1 -> ap-southeast-1"| PG
  API --> Auth
  API --> PG
  API --> Storage
  API -.-> Turnstile
  API -.-> Redis
  API -.-> Resend
```

---

## 2. Architecture Decision Records (ADRs)

| ID | Decision | Rationale |
| :--- | :--- | :--- |
| **ADR-01** | **Supabase (PostgreSQL 17 + Auth + Storage + Realtime)** | Single managed backend providing relational FKs, RLS, manual admin login, CDN image storage (`portfolio-media`), and WebSockets with zero extra servers. |
| **ADR-02** | **Pin Vercel Functions to `sin1` (`vercel.json`)** | Default `iad1` (US East) added ~220ms per DB hop to Supabase `ap-southeast-1`. Co-locating in `sin1` cuts DB latency to ~8ms and accelerates response times for Dhaka/APAC users. |
| **ADR-03** | **Server-Side `POST /api/admin/login` + Merged Cookie Jar** | Avoids build-time `NEXT_PUBLIC_*` client failures, verifies `public.admin_users` in the same request, flushes `Set-Cookie` cleanly, and uses `window.location.assign("/admin")` to eliminate App Router redirect races. |
| **ADR-04** | **React `cache()` on `getCurrentAdmin()` + Fast-Path Middleware** | Eliminates duplicate `auth.getUser()` + `admin_users` queries between `AdminLayout` and child pages, while `middleware.ts` only refreshes sessions when an `sb-*` cookie exists on `/admin/*`. |
| **ADR-05** | **Supabase Storage (`portfolio-media`) for Case Study Photos** | Admin uploads go through `POST /api/admin/uploads/work-image` (strict MIME + 5 MB validation, SVG blocked), stored under admin RLS, publicly served via Supabase CDN, and auto-cleaned on replace/delete. |
| **ADR-06** | **Non-Exposed `private.has_admin_role(text[])`** | Prevents infinite recursion on `admin_users` RLS policies and avoids exposing `SECURITY DEFINER` helpers to the public Data API. |
| **ADR-07** | **Vercel-Aware Same-Origin CSRF (`csrf.ts`)** | Validates `Origin` against incoming `x-forwarded-host` / `host`, `req.nextUrl.origin`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, and `NEXT_PUBLIC_SITE_URL`. |

---

## 3. Frontend Component Architecture

### 3.1 Public Editorial Site (`src/components/public/`)
- `Navbar.tsx` — Clean glassmorphic sticky bar (`SOFTWAVE • SOLUTIONS`, no Admin or USD/BDT controls), slow **1.25s** radial View Transition theme toggle + `.theme-transitioning` fallback.
- `SoftwaveWaveCanvas.tsx` — Interactive multi-layered flowing cyber-lime/cyan sine waves + micro-nodes.
- `SoftwaveHeroStage.tsx` — Split-screen **Live Code-to-Product** hero engine (4 blueprints, 5s auto-cycle, slow 1-char typing over ~4.2s, pulsing energy conduits, 3 igniting architecture blocks) + full-width **Interactive 2×4 Studio Poster** (5s glowing icon spotlight rings, 3D tilt, interactive 4-dot HUD).
- `SoftwaveMotion.tsx` — `[data-sw-reveal]` `IntersectionObserver` + `MutationObserver`, `.sw-spotlight` hover illumination, and `#C8FF3E` top scroll-progress bar.
- `CustomCursor.tsx` — Desktop pointer dot + spring outer ring + soft aura + morphing labels (`BOOK`, `WORK`, `CODE`, `EXPLORE`, `VIEW`, `THEME`) + click ripples.
- `HomeInteractive.tsx`, `FloatingWidgets.tsx`, `Footer.tsx`, `SafeMarkdown.tsx`, `UTMProvider.tsx`.

### 3.2 Executive Admin OS (`src/components/admin/` & `src/app/admin/`)
- `AdminShell.tsx` — Sticky desktop sidebar + mobile slide-in drawer, live nav badges, persistent `+ Add Our Work` CTA, and **`⌘K` / `Ctrl+K` Command Palette**.
- `admin/loading.tsx` — Instant dark shimmer skeleton for zero-lag route transitions.
- `WorkCmsWorkspace.tsx` — Visual portfolio grid, drag-and-drop Supabase Storage cover uploader, Add/Edit/Delete modals, optimistic Publish/Draft toggles, and 1-click Copy Live Link.
- `LeadsWorkspace.tsx` + `LeadDetailInteractive.tsx` — Server-preloaded Table/Kanban CRM, optimistic stage switching, CSV export, and Lead Detail stage pills + internal notes timeline.
- `AdminChatInbox.tsx` — Realtime chat inbox (`postgres_changes` + Broadcast) with 1-click Convert to Lead.
- `ServicesCmsWorkspace.tsx` & `SettingsWorkspace.tsx` — Live Supabase CMS editors with instant ISR cache revalidation.

---

## 4. Security & Caching Boundaries
- **ISR & On-Demand Revalidation:** Public pages cache via Next.js tags (`case-studies`, `services`, `site-settings`); every admin mutation calls both tag revalidation and `revalidatePath("/")` so new work with pics appears immediately.
- **No `service_role` in Browser:** Frontend & server SSR use `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`), relying on Postgres & Storage RLS for authorization.
- **CSP (`next.config.ts`):** Allows `https://*.supabase.co` and `wss://*.supabase.co` for Auth, REST, Storage CDN images, and Realtime WebSockets; denies framing (`frame-ancestors 'none'`).
