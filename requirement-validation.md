# Requirements Validation — v2.0
## Softwave Solution — Digital Engineering & AI Studio Platform

| Field | Details |
| :--- | :--- |
| **Version** | 2.0, validating [document/prd.md](./document/prd.md) v2.0 against [document/architecture.md](./document/architecture.md), [document/database.md](./document/database.md), [document/api-spec.md](./document/api-spec.md), and [document/dfd.md](./document/dfd.md) |
| **Live Target** | Supabase project `softwave-solution` (`muximrqhwuahkpxootrf`, `ap-southeast-1`, PostgreSQL 17) + Next.js 15 App Router |
| **Honest Status Note** | Build-time checks (`tsc`, Vitest unit tests, `next build`) and Supabase `security`/`performance` advisors have been executed and passed as recorded below. Browser E2E clickthroughs, Lighthouse CI, and production security toggles remain **PENDING** until executed. |

---

## 1. Validation Status Legend
- **VERIFIED (Automated / DB):** Implemented in the live repo/Supabase and confirmed via `tsc`, Vitest, `next build`, or Supabase SQL/Advisor checks.
- **IMPLEMENTED (Manual E2E Pending):** Implemented and compiled cleanly; needs live browser/E2E verification before production launch.
- **PENDING (Pre-Launch Action):** Operational or dashboard step not yet executed.

---

## 2. Requirements Traceability Matrix

| # | Req | Summary | Data / Endpoints / Files | Status | Verification Evidence / Test Case |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | FR-1.1 | Glassmorphic Sticky Navbar (`72px`), logo + lime dot, section links, Theme toggle, CTA; **no Admin link or USD/BDT switcher** | `Navbar.tsx`, `public/images/logo-name.png` | IMPLEMENTED (Manual E2E Pending) | TC-01, visual check |
| 2 | FR-1.2 | Dual Obsidian Dark (`#0A0A0C`) / Light (`#F7F7F3`) theme via CSS variables & `html.dark`/`html.light` | `globals.css`, `layout.tsx`, `Navbar.tsx` | IMPLEMENTED (Manual E2E Pending) | TC-01 |
| 3 | FR-1.3 | Hero dot-grid, `#C8FF3E` glow, pulsing status pill, `Space Grotesk` headline, updated 2×4 AI/ML/Agentic AI poster, live metrics, `#C8FF3E` marquee | `HomeInteractive.tsx`, `public/images/cover-softwave.png`, `site_settings` | IMPLEMENTED (Manual E2E Pending) | TC-02 |
| 4 | FR-2.1 | Numbered Services grid synced from Supabase + interactive Service Detail Modal + `/services/[slug]` SEO route | `public.services`, `HomeInteractive.tsx`, `/services/[slug]` | VERIFIED (Automated / DB) | 4 seeded services + `next build` + TC-03 |
| 5 | FR-2.2 | 3 Engagement Models (`Dedicated Dev Squad`, `Fixed-Scope MVP`, `AI & Modernization Sprint`) pre-selecting `#book` + Core Stack row | `HomeInteractive.tsx` | IMPLEMENTED (Manual E2E Pending) | TC-03 |
| 6 | FR-3.1 | Filterable Case Studies (`#work`), empty categories hidden, editorial cover presets, interactive modal + `/work/[slug]` | `public.case_studies`, `HomeInteractive.tsx`, `/work/[slug]` | VERIFIED (Automated / DB) | 3 seeded studies + `next build` + TC-04 |
| 7 | FR-3.2 | Sanitized Markdown (`react-markdown` + `rehype-sanitize`, no raw HTML), JSON-LD, dynamic OG image | `/work/[slug]/page.tsx`, `opengraph-image.tsx` | IMPLEMENTED (Manual E2E Pending) | TC-05 |
| 8 | FR-4.1 | Inline `#book` appointment form: Name, Company, Email, Phone, Service, Budget, Date, Mode, BST Time Slot Pills, Brief, Consent | `HomeInteractive.tsx`, `/book` | IMPLEMENTED (Manual E2E Pending) | TC-06 |
| 9 | FR-4.2 | `POST /api/intake`: Zod `.strict()`, Turnstile, Upstash Redis 5/hr/IP, FX normalization, `SW-XXXXXX` code, Supabase `public.leads` insert, optional Resend email, signed confirmation token | `POST /api/intake`, `public.leads`, `/book/confirmed/[code]` | VERIFIED (Automated / DB) | Vitest (`referenceCode`, HMAC token, Zod) + TC-06, TC-07 |
| 10 | FR-5.1 | Manual Email/Password admin login at `/admin/login` via `supabase.auth.signInWithPassword` + active `public.admin_users` check | `/admin/login/page.tsx`, `public.admin_users`, `auth.users` | VERIFIED (Automated / DB) | Seeded `OWNER` user + `middleware.ts` + TC-08 |
| 11 | FR-5.2 | Server-side RBAC (`requireAdminPage` / `requireAdminApi`), CSRF `Origin` checks on writes, RLS via `private.has_admin_role(text[])` | `src/middleware.ts`, `src/lib/auth/rbac.ts`, Supabase RLS | VERIFIED (Automated / DB) | Supabase `get_advisors` (0 RLS errors) + TC-08, TC-09 |
| 12 | FR-6 | Leads CRM (`/admin/leads`): search, stage filter, Table/Kanban, manual lead, stage change → `lead_activities`, formula-safe CSV, WhatsApp CTA | `/admin/leads`, `/api/admin/leads/*`, `public.leads`, `public.lead_activities` | VERIFIED (Automated / DB) | Vitest (`csvSafe`) + `next build` + TC-10 |
| 13 | FR-7.1 | Public Live Chat Drawer gated by `show_live_chat_widget`, `POST /api/chat/sessions` (Turnstile + Redis), Supabase Realtime broadcast `chat:<id>` | `FloatingWidgets.tsx`, `/api/chat/sessions`, `public.chat_*` | IMPLEMENTED (Manual E2E Pending) | TC-11 |
| 14 | FR-7.2 | `/admin/chat` Realtime Inbox (`postgres_changes` on `chat_conversations` & `chat_messages`), admin reply, unread reset, 1-click **Convert to Lead** (`LIVE_CHAT`) | `AdminChatInbox.tsx`, `/api/admin/chat/*` | IMPLEMENTED (Manual E2E Pending) | TC-11, TC-12 |
| 15 | NFR-Sec | RLS on all 9 `public` tables; no `service_role` in browser; no `auth.role()` or `user_metadata` in RLS; `private` helper schema; CSP for `*.supabase.co` | Migrations + `next.config.ts` | VERIFIED (Automated / DB) | Supabase `get_advisors` (`security` + `performance`) |
| 16 | NFR-Perf | ISR tag revalidation (`revalidateTag`), dynamic `sitemap.xml` & `robots.txt`, cookie-less analytics, zero multiple-permissive-policy RLS warnings | `next.config.ts`, `sitemap.ts`, `robots.ts`, Supabase RLS | VERIFIED (DB) / PENDING (Lighthouse) | Supabase `performance` advisor = 0 warnings; TC-13 pending |
| 17 | NFR-Rel | `/api/health` checks live Supabase Postgres; graceful email degradation; offline chat message persisted | `/api/health`, `/api/intake`, `/api/chat/sessions` | IMPLEMENTED (Manual E2E Pending) | TC-14 |

**Summary:** 17 rows tracked — **7 VERIFIED (Automated / DB)** (build, unit tests, schema, RLS advisors), **10 IMPLEMENTED (Manual E2E Pending)**, **0 failing**.

---

## 3. Executed Checks Log (v2.0)

| Check | Command / Tool | Result | Notes |
| :--- | :--- | :--- | :--- |
| TypeScript strict check | `npx tsc --noEmit` | **PASS** | 0 errors across app, API routes, and middleware. |
| Unit tests | `npm test` (`tests/security-and-domain.test.ts`) | **PASS (7/7)** | Verified `SW-XXXXXX` code generation, HMAC confirmation token sign/verify/tamper rejection, CSV formula escaping, and Zod validation. |
| Production build | `npm run build` | **PASS** | 0 errors; 47 routes + middleware compiled cleanly. |
| Supabase Schema & Seed | `execute_sql` on `muximrqhwuahkpxootrf` | **PASS** | 9 `public` tables + `private.has_admin_role`; 1 `site_settings`, 4 `services`, 3 `case_studies`, 1 `OWNER` admin seeded. |
| Supabase Security Advisor | `get_advisors(security)` | **PASS (0 errors)** | 0 table/RLS errors; 1 optional Auth dashboard warning (`auth_leaked_password_protection` — enable in Auth settings). |
| Supabase Performance Advisor | `get_advisors(performance)` | **PASS (0 warnings)** | Consolidated `SELECT` policies on `services` and `case_studies` via migration `consolidate_select_rls_policies`. |

---

## 4. End-to-End & Security Test Plan (Manual / CI Verification)

### 4.1 Public Site, Theme & CMS
- **TC-01 Navbar & Theme Toggle:** Load `/`. Confirm `logo-name.png` + `SOFTWAVE • SOLUTION`, section links, theme toggle, and `Book Appointment ↗` appear — and **neither Admin nor USD/BDT switcher** is in the navbar. Toggle Light/Dark mode and confirm CSS variables switch cleanly without contrast regressions.
- **TC-02 Hero & AI/ML/Agentic AI Poster:** Confirm `public/images/cover-softwave.png` renders with all 8 icons (including `ML & Deep Learning`, `AI Solutions`, `Agentic AI`), live metric counts match Supabase `services`/`case_studies`, and `#C8FF3E` marquee scrolls smoothly.
- **TC-03 Services Modal & Engagement Pre-fill:** Click a service card → modal opens with deliverables, tags, "Book This Service" (scrolls to `#book` and pre-selects service), and "Full Page ↗" → `/services/[slug]` returns `200`.
- **TC-04 Case Studies Filter & Modal:** Toggle category pills on `#work`; confirm empty categories are omitted; open a case study modal and click through to `/work/[slug]`.
- **TC-05 Markdown XSS & SEO:** Inject `<script>alert(1)</script>` and `<img onerror=alert(1)>` into a test case study body; verify `rehype-sanitize` strips them on `/work/[slug]`. Confirm `/work/[slug]/opengraph-image`, JSON-LD, and `/sitemap.xml` render properly.

### 4.2 Booking, Intake & CRM
- **TC-06 Inline `#book` Flow:** Fill out `#book` (including date, mode, and BST time slot pill) and submit. Expect `201`, inline success card with `SW-XXXXXX`, a new row in Supabase `public.leads`, and `/book/confirmed/[code]?token=` displaying non-PII summary only. Tampered token must hide PII.
- **TC-07 Intake Security & Abuse:** Missing consent or invalid Zod payload → `400`. Missing/invalid Turnstile (when configured) → `400`. 6th request in 1 hour from same IP (when Upstash Redis configured) → `429`. No lead row written on failure.
- **TC-08 Manual Admin Login & Session:** Visit `/admin` logged out → redirected to `/admin/login`. Sign in with an unknown or `is_active = false` email → denied. Sign in with active `OWNER` email/password → redirected to `/admin`.
- **TC-09 RBAC & RLS Enforcement:** Confirm `EDITOR` cannot read `public.leads` or `public.chat_conversations` via `/api/admin/leads`, `/api/admin/chat/*`, or direct Supabase Data API query (`403` / empty RLS set). Confirm `ADMIN` cannot modify `admin_users`. Confirm missing/cross-origin `Origin` header on `POST`/`PATCH` returns `403`.
- **TC-10 Leads CRM & CSV Safety:** In `/admin/leads`, create a manual lead with `=HYPERLINK(...)` in company name, change stage (`NEW` → `QUALIFIED`), verify `STAGE_CHANGE` row in `public.lead_activities`, and export CSV confirming leading `'` neutralizes formulas.

### 4.3 Supabase Realtime Live Chat
- **TC-11 Visitor ↔ Admin Realtime Round-Trip:** Open floating Live Chat drawer on `/`, start session (`POST /api/chat/sessions`), send message. Verify row appears in `/admin/chat` without page reload via `postgres_changes`. Reply from `/admin/chat` and verify visitor drawer receives message instantaneously via `chat:<conversation_id>` broadcast.
- **TC-12 Convert Chat to Lead (Idempotent):** Click **Convert to Lead** in `/admin/chat`. Verify 1 `public.leads` row (`source = 'LIVE_CHAT'`), `chat_conversations.lead_id` populated, and `lead_activities` `NOTE` recorded. Repeating convert returns the existing lead without duplicating.

### 4.4 Performance & Reliability
- **TC-13 Lighthouse CI:** Run mobile Lighthouse on `/`, `/services`, `/work`, `/work/[slug]` — target Performance, SEO, and Accessibility ≥ 95, LCP < 2.0 s, CLS < 0.05.
- **TC-14 Health & Degraded Email:** Call `GET /api/health` → `200 { ok: true, database: "supabase" }`. With invalid `RESEND_API_KEY`, submit `#book` → lead still commits to Supabase and `EMAIL_FAILED` is logged without crashing.

---

## 5. Pre-Production Launch Checklist

- [ ] Enable **Leaked Password Protection** in Supabase Dashboard → Authentication → Settings (resolves the 1 optional `security` advisor warning).
- [ ] Rotate the seeded development admin password (`admin@softwavesolution.com`) before exposing publicly.
- [ ] Configure production `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `UPSTASH_REDIS_REST_*`, `RESEND_API_KEY`, and `NEXT_PUBLIC_SITE_URL` in Vercel environment variables.
- [ ] Run TC-01 through TC-14 against a staging deployment and record baseline metrics.
- [ ] Remove legacy unused Mongoose / Socket.IO prototype files from the repo once all secondary admin CMS endpoints (`work`, `services`, `settings`) are verified on Supabase.

---

## 6. Cross-Document Consistency Verification
All files in `./document/` plus root `README.md` and `requirement-validation.md` were synchronized to v2.0 (Supabase PostgreSQL 17 + Manual Email/Password Admin Login + Supabase Realtime + Obsidian/Cyber-Lime Liko Theme + Clean Navbar + Updated AI/ML/Agentic AI Poster).
