# System Architecture Document — v2.0
## Softwave Solution — Next.js + Supabase (Postgres, Auth, Realtime)

| Field | Details |
| :--- | :--- |
| **Version** | 2.0 (Live Supabase Baseline — supersedes v1.1 MongoDB/Socket.IO draft) |
| **Status** | Built & Verified (`tsc --noEmit`, `vitest`, `next build`, Supabase Advisors) |
| **Supabase Project** | `softwave-solution` (`muximrqhwuahkpxootrf`, region `ap-southeast-1`, Postgres 17) |
| **Stack** | Next.js 15 (App Router), TypeScript, Tailwind CSS v4, `@supabase/supabase-js`, `@supabase/ssr`, Zod, `react-markdown` + `rehype-sanitize`, Resend, Upstash Redis, Cloudflare Turnstile |

---

## 1. High-Level System Architecture

```mermaid
flowchart TB
    V["Public Visitor (Dark/Light Liko UI)"]
    A["Internal Admin (OWNER / ADMIN / EDITOR)"]

    subgraph Vercel["Next.js 15 App Router (Vercel / Localhost)"]
        MW["src/middleware.ts (Supabase SSR Cookie Refresh)"]
        PUB["Public Pages (/, /services, /work, /book) — ISR"]
        OG["Dynamic OG Route (/work/[slug]/opengraph-image)"]
        ADM["Admin Workspace (/admin/login, /admin/*)"]
        API["Route Handlers (/api/intake, /api/chat/*, /api/admin/*, /api/health)"]
    end

    subgraph Supabase["Supabase Platform (softwave-solution · ap-southeast-1)"]
        PG[("PostgreSQL 17 + Row-Level Security (9 Tables)")]
        SAUTH["Supabase Auth (Manual Email / Password)"]
        SRT["Supabase Realtime (Postgres Changes + Broadcast)"]
    end

    subgraph External["Optional Security & Messaging"]
        REDIS[("Upstash Redis (Rate Limiting)")]
        TURN["Cloudflare Turnstile (Bot Check)"]
        RESEND["Resend (Transactional Email Alerts)"]
        CAL["Cal.com (Optional Calendar Embed / Webhook)"]
    end

    V --> PUB
    V --> API
    V -- "WSS Broadcast (chat:<convId>)" --> SRT
    A --> MW
    MW --> ADM
    MW --> API
    ADM -- "signInWithPassword" --> SAUTH
    ADM -- "WSS Postgres Changes" --> SRT
    PUB --> PG
    API --> PG
    API --> SAUTH
    API --> REDIS
    API --> TURN
    API --> RESEND
    CAL -- "Optional Webhook" --> API
```

---

## 2. Key Architecture Decision Records (ADRs)

| ADR | Decision | Rationale |
| :--- | :--- | :--- |
| **ADR-01** | **Supabase (PostgreSQL 17 + Auth + Realtime)** as unified backend | Replaces separate MongoDB Atlas + Auth.js + Socket.IO server with one managed platform, native foreign keys, Row-Level Security, and built-in WebSockets. |
| **ADR-02** | **Manual Email/Password Admin Login (`signInWithPassword`)** | Eliminates OAuth setup friction while enforcing strict authorization via `public.admin_users` (`is_active = true`, role check) + `private.has_admin_role()`. |
| **ADR-03** | **Publishable Key Only (`sb_publishable_...`) + Strict RLS** | Never exposes `service_role` to the browser; `anon` has zero `SELECT` access on `leads`, `meetings`, `lead_activities`, or `chat_*`, preventing PII leaks even via direct Data API calls. |
| **ADR-04** | **Private Schema Helper (`private.has_admin_role`)** | Avoids recursive RLS evaluation on `admin_users` while keeping the `SECURITY DEFINER` function out of the exposed `public` schema with `SET search_path = ''`. |
| **ADR-05** | **Supabase Realtime (Broadcast + Postgres Changes)** | Delivers instant visitor ↔ admin chat without deploying a separate WebSocket Node host: admins listen to `postgres_changes` under RLS, and broadcast replies onto `chat:<conversation_id>`. |
| **ADR-06** | **Obsidian (`#0A0A0C`) + Cyber-Lime (`#C8FF3E`) Dual-Mode Theme** | Matches the Liko editorial aesthetic with CSS custom properties (`html.dark` / `html.light`), interactive modals on `/`, and dedicated ISR SEO routes (`/services/[slug]`, `/work/[slug]`). |

---

## 3. Application Directory Structure

```text
src/
├── middleware.ts                           # Refreshes Supabase SSR auth cookies on /admin/* & /api/admin/*
├── app/
│   ├── layout.tsx                          # Space Grotesk, Inter, JetBrains Mono, html.dark default, Vercel Analytics
│   ├── globals.css                         # Obsidian/Charcoal/Lime + Light theme CSS vars, marquee, cover presets
│   ├── (public)/
│   │   ├── layout.tsx                      # Navbar (clean, no Admin/currency), Footer, UTMProvider, FloatingWidgets
│   │   ├── page.tsx                        # Server loader -> HomeInteractive (Hero, Poster, Services, Models, Work, #book)
│   │   ├── services/page.tsx & [slug]/page.tsx
│   │   ├── work/page.tsx & [slug]/page.tsx & [slug]/opengraph-image.tsx
│   │   ├── book/page.tsx & confirmed/[code]/page.tsx
│   │   ├── privacy/page.tsx & terms/page.tsx
│   ├── admin/
│   │   ├── login/page.tsx                  # Manual Email + Password login (Supabase Auth)
│   │   ├── layout.tsx                      # Obsidian + Cyber-Lime Softwave OS sidebar
│   │   ├── page.tsx                        # Dashboard KPIs (New Leads, Open Chats, Pipeline USD, Work/Services)
│   │   ├── leads/page.tsx & [id]/page.tsx  # Table/Kanban CRM, manual lead, CSV export, timeline
│   │   ├── chat/page.tsx                   # Live Supabase Realtime inbox + 1-click Convert to Lead
│   │   ├── work/page.tsx, services/page.tsx, settings/page.tsx
│   ├── api/
│   │   ├── health/route.ts                 # Supabase DB health ping
│   │   ├── intake/route.ts                 # Turnstile + Redis + Zod -> Supabase public.leads
│   │   ├── chat/sessions/route.ts          # Turnstile + Redis -> Supabase public.chat_conversations + initial message
│   │   └── admin/
│   │       ├── leads/route.ts, [id]/route.ts, export/route.ts
│   │       └── chat/conversations/route.ts, [id]/route.ts, [id]/messages/route.ts, [id]/convert/route.ts
│   ├── sitemap.ts & robots.ts
├── lib/
│   ├── supabase/
│   │   ├── client.ts                       # createBrowserClient (publishable key)
│   │   └── server.ts                       # createServerClient (cookie-aware) + createPublicSupabase (ISR stateless)
│   ├── auth/rbac.ts                        # getCurrentAdmin(), requireAdminPage(), requireAdminApi()
│   ├── services/public-data.ts             # unstable_cache loaders reading Supabase with tags
│   ├── security/                           # errors.ts, tokens.ts (HMAC timingSafeEqual), csrf.ts, csv.ts
│   └── integrations/                       # ratelimit.ts (Upstash), turnstile.ts, resend.ts
└── components/
    ├── public/                             # Navbar, Footer, HomeInteractive, FloatingWidgets, SafeMarkdown, UTMProvider
    └── admin/                              # LeadsWorkspace, AdminChatInbox
public/images/
├── logo-name.png                           # Softwave Solutions S-wave logo
└── cover-softwave.png                      # 2x4 Poster (Mobile, Web, Backend, Cloud, ML & Deep Learning, AI, Agentic AI, Maintenance)
```

---

## 4. Security & Caching Controls

- **CSP (`next.config.ts`):** `connect-src` allows `'self'`, `https://*.supabase.co`, `wss://*.supabase.co`, Turnstile, and Cal.com; `frame-ancestors 'none'`.
- **RBAC + RLS Defense-in-Depth:** Even if an API route were misconfigured, PostgreSQL RLS enforces `private.has_admin_role(...)` on every table.
- **CSRF Protection:** All non-`GET` `/api/admin/*` handlers verify `Origin === NEXT_PUBLIC_SITE_URL`.
- **XSS & CSV Protection:** `react-markdown` + `rehype-sanitize` on all Markdown; CSV cells starting with `=`, `+`, `-`, `@`, `\t`, `\r` prefixed with `'`.
- **ISR Tags:** `site-settings`, `services`, `case-studies` (5-minute revalidate + on-demand `revalidateTag`).

---

## 5. Environment Variables (`.env.local`)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://muximrqhwuahkpxootrf.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
CONFIRMATION_TOKEN_SECRET=<32-byte-secret>
CALCOM_WEBHOOK_SECRET=<optional-webhook-secret>
NEXT_PUBLIC_CALCOM_LINK=softwave-solution/discovery-call
RESEND_API_KEY=<optional-resend-key>
UPSTASH_REDIS_REST_URL=<optional-upstash-url>
UPSTASH_REDIS_REST_TOKEN=<optional-upstash-token>
TURNSTILE_SECRET_KEY=<optional-turnstile-secret>
```
