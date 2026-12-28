# Softwave Solution — Digital Engineering & AI Studio (Vision v2.0)

> **This file is the vision summary only.** Requirements live in [prd.md](./prd.md). Technical architecture lives in [architecture.md](./architecture.md), database schema in [database.md](./database.md), and API contracts in [api-spec.md](./api-spec.md).

## 1. What We're Building
A high-contrast, dark-first editorial agency website and internal **Softwave OS** workspace powered by **Next.js (App Router) + Supabase (PostgreSQL, Auth, Realtime)**—built specifically for Softwave Solution's own B2B growth first.

Visual direction: **Liko-inspired Obsidian (`#0A0A0C`) + Charcoal (`#111115`) + Cyber-Lime (`#C8FF3E`)** aesthetic with a built-in Light/Dark theme toggle, `Space Grotesk` + `Inter` + `JetBrains Mono` typography, and Softwave's custom logo (`logo-name.png`) and 8-capability poster (`cover-softwave.png` featuring **ML & Deep Learning**, **AI Solutions**, and **Agentic AI**).

## 2. Who It's For
- **International B2B buyers** (US/EU/UK/APAC): want senior engineering credibility, transparent project scoping, interactive case studies, and direct consultation scheduling.
- **Regional buyers** (Bangladesh, South Asia, MENA): value fast WhatsApp and live real-time chat responsiveness alongside structured discovery calls.

## 3. Core Value
- **High-Contrast Editorial Showcase + SEO:** Single-page smooth-scrolling experience (`#services`, `#about`, `#work`, `#book`, `#contact`) with interactive detail modals **plus** dedicated indexable SEO routes (`/services/[slug]`, `/work/[slug]`, dynamic OG images, `sitemap.xml`).
- **Live Supabase Booking & CRM:** Visitors pick a date, meeting mode, and BST time slot directly on `#book`, saving straight into Supabase `public.leads` with a `SW-XXXXXX` tracking code.
- **Manual Admin Auth & Workspace:** Clean manual email/password sign-in via Supabase Auth at `/admin/login` (intentionally kept out of the public navbar; linked quietly in the footer).
- **Zero-Infra Real-Time Live Chat:** Powered natively by **Supabase Realtime** (Postgres Changes + Broadcast) with an `/admin/chat` inbox and 1-click **Convert to Lead** (`LIVE_CHAT`).

## 4. Capabilities at a Glance
| Area | Public Website | Admin Workspace (`/admin`) |
| :--- | :--- | :--- |
| **Brand & UI** | Obsidian/Cyber-Lime Liko theme, Light/Dark toggle, clean navbar (no Admin or currency clutter), AI/ML/Agentic AI poster, lime marquee | Matching dark Obsidian + Cyber-Lime Softwave OS sidebar |
| **Content** | Interactive Service modals + `/services/[slug]`, 3 Engagement Models, Filterable Case Studies + `/work/[slug]` | Live Supabase Case Studies & Services CMS |
| **Conversion** | Inline `#book` scheduler (date, mode, time-slot pills), WhatsApp pill, Supabase Realtime Live Chat drawer | Leads CRM (Table + Kanban, search, stage updates, CSV export), `/admin/chat` live inbox + Convert to Lead |
| **Access** | Public | Manual email/password Supabase Auth (`OWNER`, `ADMIN`, `EDITOR`) + Row-Level Security (RLS) |

## 5. Roadmap
1. **Live Foundation (Completed):** Supabase project `softwave-solution` (`ap-southeast-1`), Postgres 17 schema + RLS + Realtime, Liko Obsidian/Lime public site, interactive modals, live `#book` intake, manual `/admin/login`, CRM dashboard, and Realtime chat inbox.
2. **Next Polish (Milestone 2):** Inline CRUD edit modals inside `/admin/work`, `/admin/services`, and `/admin/settings`, Supabase Storage cover uploads, and Cal.com webhook sync.
3. **Post-Validation (Milestone 3):** Proposals, client portal, and Stripe/SSLCommerz milestone invoicing once lead volume justifies it.
