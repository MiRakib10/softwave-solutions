# System Architecture — v2.3
## Softwave Solutions — Next.js 15 + Supabase + Vercel `sin1` Production Stack

| Field | Details |
| :--- | :--- |
| **Version** | 2.3 (Live Production Architecture — `https://softwave-solutions.vercel.app`) |
| **GitHub Repo** | `MiRakib10/softwave-solutions` (`main` auto-deploys to Vercel Production) |
| **Live Supabase Project** | `softwave-solution` (`muximrqhwuahkpxootrf`, region `ap-southeast-1` Singapore, PostgreSQL 17) |
| **Vercel Function Region** | **`sin1` (Singapore)** via `vercel.json` — co-located with Supabase `ap-southeast-1` (~8ms DB RTT) |
| **UI/UX Specification** | [design.md](./design.md) — Color Tokens, Wireframes, Futuristic Canvas & Motion Specs |

---

## 1. High-Level Topology

```mermaid
flowchart LR
  subgraph Client["Browser (Public & Admin OS)"]
    UI["Next.js App Router UI<br/>Sea-Green/Ocean-Blue Dual Theme (1.25s Sweep)<br/>Futuristic Digital Abstract Canvas + 4s 3x3 Poster Hero<br/>WhatsApp Free Consultation CTA"]
    AdminUI["SOFTWAVE OS Admin (/admin/*)<br/>Work & Pics CMS • Cmd+K • Leads CRM • Settings"]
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
  end

  subgraph Aux["External & Optional Integrations"]
    WhatsApp["WhatsApp Deep Link (wa.me)<br/>Free Consultation CTA"]
    Turnstile["Cloudflare Turnstile"]
    Redis["Upstash Redis Rate Limit"]
    Resend["Resend Transactional Email"]
  end

  UI -->|"HTTPS ISR / API"| SSR
  UI -->|"POST /api/intake"| API
  UI -.->|"Click Official Logo CTA"| WhatsApp
  AdminUI -->|"POST /api/admin/login & CRUD"| API
  AdminUI -->|"multipart/form-data (5 MB)"| API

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
| **ADR-01** | **Supabase (PostgreSQL 17 + Auth + Storage + RLS)** | Single managed backend providing relational FKs, row-level security, manual admin login, and CDN image storage (`portfolio-media`) with zero extra servers. |
| **ADR-02** | **Pin Vercel Functions to `sin1` (`vercel.json`)** | Default `iad1` (US East) added ~220ms per DB hop to Supabase `ap-southeast-1`. Co-locating in `sin1` cuts DB latency to ~8ms and accelerates response times for Dhaka/APAC visitors. |
| **ADR-03** | **Server-Side `POST /api/admin/login` + Merged Cookie Jar** | Avoids build-time `NEXT_PUBLIC_*` client failures, verifies `public.admin_users` in the same request, flushes `Set-Cookie` cleanly, and uses `window.location.assign("/admin")` to eliminate App Router redirect races. |
| **ADR-04** | **React `cache()` on `getCurrentAdmin()` + Fast-Path Middleware** | Eliminates duplicate `auth.getUser()` + `admin_users` queries between `AdminLayout` and child pages, while `middleware.ts` only refreshes sessions when an `sb-*` cookie exists on `/admin/*`. |
| **ADR-05** | **Supabase Storage (`portfolio-media`) for Case Study Photos** | Admin uploads go through `POST /api/admin/uploads/work-image` (strict MIME + 5 MB validation, SVG blocked), stored under admin RLS, publicly served via Supabase CDN, and auto-cleaned on replace/delete. |
| **ADR-06** | **Non-Exposed `private.has_admin_role(text[])`** | Prevents infinite recursion on `admin_users` RLS policies and avoids exposing `SECURITY DEFINER` helpers to the public Data API. |
| **ADR-07** | **Vercel-Aware Same-Origin CSRF (`csrf.ts`)** | Validates `Origin` against incoming `x-forwarded-host` / `host`, `req.nextUrl.origin`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, and `NEXT_PUBLIC_SITE_URL`. |
| **ADR-08** | **Dual-Canvas Layered Background + WhatsApp-First Conversion** | Separates the site-wide fixed futuristic canvas (`AmbientBackdrop.tsx`, pauses on `visibilitychange` & `prefers-reduced-motion`) from the hero kinetic wave canvas (`SoftwaveWaveCanvas.tsx`), and replaces Live Chat with direct **WhatsApp Free Consultation** (`wa.me`) to eliminate background WebSocket overhead on public pages. |
| **ADR-09** | **Graceful Production Intake Guards & Direct CRM Outreach** | `verifyTurnstileToken()` and `signConfirmationToken()` operate gracefully on zero-extra-secret Vercel deployments (enforcing Cloudflare `siteverify` automatically once both keys are added), while `POST /api/intake` protects against cross-origin spam via `verifyCsrfOrigin()` and Admin CRM exposes direct `tel:`, `wa.me`, and `mailto:` outreach pills. |

---

## 3. Frontend Component Architecture

### 3.1 Public Editorial Site (`src/components/public/`)
- `AmbientBackdrop.tsx` — Fixed site-wide **Futuristic Technology Digital Abstract Background** canvas (receding 3D cyber-grid horizon, procedural 45°/90° circuit traces with racing luminous pulses, counter-rotating holographic HUD rings, floating hexagons, abstract digital mesh, fiber-optic light streaks, plus 3 drifting aurora orbs & readability vignette).
- `Navbar.tsx` — Clean glassmorphic sticky bar (`SOFTWAVE • SOLUTIONS`, no Admin or USD/BDT controls), slow **1.25s** radial View Transition theme toggle + `.theme-transitioning` fallback across Sea-Green/Ocean-Blue Dark & Light palettes.
- `SoftwaveWaveCanvas.tsx` — Hero multi-layered flowing kinetic sine ribbons + traveling wave packets + neural constellation links + magnetic pointer tethers + ambient/click sonar ripples.
- `SoftwaveHeroStage.tsx` — Streamlined 5/7 Hero Showcase pairing a synchronized **4-second (`4000ms`)** rotating editorial headline & 4 interactive capability pills with the floating, 3D-tilting **3×3 Softwave Solutions Poster** (`public/images/cover-softwave.png`, 9 capabilities incl. **Digital Marketing**, glowing spotlight rings, scanline beam, and 4-dot HUD).
- `SoftwaveMotion.tsx` — `[data-sw-reveal]` `IntersectionObserver` + `MutationObserver`, `.sw-spotlight` hover illumination, and `#18E0C0` top scroll-progress hairline.
- `CustomCursor.tsx` — Desktop pointer dot + spring outer ring + soft aura + adaptive theme tokens + contextual labels (`BOOK`, `WORK`, `EXPLORE`, `VIEW`, `THEME`) + click ripples.
- `FloatingWidgets.tsx` — Official green WhatsApp logo SVG (`#25D366`) + pulsing online dot + **"Free Consultation"** floating pill (`wa.me`). Live Chat removed.
- `HomeInteractive.tsx`, `Footer.tsx`, `SafeMarkdown.tsx`, `UTMProvider.tsx`.

### 3.2 Executive Admin OS (`src/components/admin/` & `src/app/admin/`)
- `AdminShell.tsx` — Sticky desktop sidebar (`Overview`, `Leads & Calls`, `Our Work & Pics`, `Services CMS`, `Site Settings`) + mobile slide-in drawer, live lead count badge, persistent `+ Add Our Work` CTA, and **`⌘K` / `Ctrl+K` Command Palette**.
- `admin/loading.tsx` — Instant dark shimmer skeleton for zero-lag route transitions.
- `WorkCmsWorkspace.tsx` — Visual portfolio grid, drag-and-drop Supabase Storage cover uploader, Add/Edit/Delete modals, optimistic Publish/Draft toggles, and 1-click Copy Live Link.
- `LeadsWorkspace.tsx` + `LeadDetailInteractive.tsx` — Server-preloaded Table/Kanban CRM with **Contact & Quick Actions** (`Call Direct`, `WhatsApp`, `Email` pills), phone/name/email/company search, manual lead phone input, optimistic stage switching, CSV export, and Lead Detail direct outreach header + stage pills + internal notes timeline.
- `ServicesCmsWorkspace.tsx` & `SettingsWorkspace.tsx` — Live Supabase CMS editors with instant ISR cache revalidation.

---

## 4. Security & Caching Boundaries
- **ISR & On-Demand Revalidation:** Public pages cache via Next.js tags (`case-studies`, `services`, `site-settings`); every admin mutation calls both tag revalidation and `revalidatePath("/")` so new work with pics appears immediately.
- **No `service_role` in Browser:** Frontend & server SSR use `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`), relying on Postgres & Storage RLS for authorization.
- **CSP (`next.config.ts`):** Allows `https://*.supabase.co` and `wss://*.supabase.co` for Auth, REST, and Storage CDN images; denies framing (`frame-ancestors 'none'`).
