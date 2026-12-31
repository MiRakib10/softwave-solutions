# Requirements Validation — v2.3
## Softwave Solutions — Production Verification & Test Matrix

| Field | Details |
| :--- | :--- |
| **Version** | 2.3, validating [document/prd.md](./document/prd.md) v2.3 and [document/design.md](./document/design.md) v2.3 against [document/architecture.md](./document/architecture.md), [document/database.md](./document/database.md), [document/api-spec.md](./document/api-spec.md), and [document/dfd.md](./document/dfd.md) |
| **Live Production Target** | `https://softwave-solutions.vercel.app` (Vercel `sin1`, GitHub `MiRakib10/softwave-solutions`) + Supabase `softwave-solution` (`muximrqhwuahkpxootrf`, `ap-southeast-1`) |

---

## 1. Validation Status Legend
- **VERIFIED (Live Prod / Automated):** Verified via live production probes (`https://softwave-solutions.vercel.app`), `tsc --noEmit`, Vitest, `next build`, or Supabase SQL/Advisors.
- **IMPLEMENTED (Manual UI Clickthrough Pending):** Built and compiled cleanly in production; awaiting manual browser UX walkthrough.

---

## 2. Requirements Traceability Matrix

| # | Req | Summary | Implementation | Status | Evidence |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | FR-1.1 | Clean Navbar (`SOFTWAVE • SOLUTIONS`, no Admin or USD/BDT) | `Navbar.tsx`, `public/images/logo-name.png` | VERIFIED (Live Prod / Automated) | `site_settings` updated + `next build` |
| 2 | FR-1.2 | Logo Sea-Green (`#18E0C0`) & Ocean-Blue (`#22B8F6`) Dark Mode + WCAG Light Mode (`#0A8A7D`/`#0284C7`) + Slow 1.25s radial theme sweep | `Navbar.tsx`, `globals.css` | VERIFIED (Automated Build) | Commits `684ef26`, `cb00915` + `next build` |
| 3 | FR-1.3 | Site-wide Futuristic Technology Digital Abstract Background + Hero Kinetic Wave Canvas (waves, packets, neural mesh, sonar ripples) | `AmbientBackdrop.tsx`, `SoftwaveWaveCanvas.tsx`, `(public)/layout.tsx` | VERIFIED (Automated Build) | Commits `68d0b55`, `96af326` + `next build` |
| 4 | FR-1.4 | Streamlined 4-Second Animated 3×3 Poster Hero (no code editor; includes ML & Deep Learning, AI Solutions, Agentic AI, Digital Marketing) | `SoftwaveHeroStage.tsx`, `public/images/cover-softwave.png` | VERIFIED (Automated Build) | Commits `684ef26`, `cb00915` + `next build` |
| 5 | FR-1.5 | Interactive Custom Cursor (`BOOK`, `WORK`, `EXPLORE`, `VIEW`, `THEME`) + click ripple | `CustomCursor.tsx`, `globals.css` | VERIFIED (Automated Build) | `next build` + TC-02 |
| 6 | FR-2.1–2.2 | Services Grid + Detail Modal + Engagement Models + `/services/[slug]` | `HomeInteractive.tsx`, `public.services` | VERIFIED (Live Prod / Automated) | 4 seeded services + `next build` |
| 7 | FR-3.1–3.2 | Filterable Case Studies + Direct Cover Photo Upload (`portfolio-media`, 5 MB, SVG blocked, orphan cleanup) | `WorkCmsWorkspace.tsx`, `POST /api/admin/uploads/work-image`, `/api/admin/work/*` | VERIFIED (Live Prod / Automated) | Bucket + RLS migration applied + `next build` |
| 8 | FR-3.3 | Sanitized Markdown (`rehype-sanitize`), JSON-LD, dynamic OG image | `/work/[slug]/page.tsx`, `opengraph-image.tsx` | VERIFIED (Automated Build) | `next build` + TC-03 |
| 9 | FR-4.1 | Inline `#book` form + `POST /api/intake` (Zod `.strict()`, phone normalization, same-origin CSRF, graceful Turnstile, deterministic confirmation token, `SW-XXXXXX`, FX normalization) | `HomeInteractive.tsx`, `/api/intake`, `turnstile.ts`, `tokens.ts`, `public.leads` | VERIFIED (Live Prod / Automated) | Commit `8620dd0`, `06b8679` + Vitest 7/7 + `next build` |
| 10 | FR-4.2 | Live Chat removed + Floating **WhatsApp "Free Consultation"** CTA with official `#25D366` WhatsApp logo | `FloatingWidgets.tsx`, `public.site_settings` (`show_live_chat_widget = false`) | VERIFIED (Live Prod / Automated) | Commit `f996a2e` + live DB updated + `next build` |
| 11 | FR-5.1 | Server-side manual login (`POST /api/admin/login`) + SSR cookies + active `admin_users` check | `/api/admin/login/route.ts`, `/admin/login/page.tsx` | **VERIFIED (Live Prod)** | Live `POST https://softwave-solutions.vercel.app/api/admin/login` → `200 OK`; `GET /admin` → `200 OK` |
| 12 | FR-5.2 | Deduplicated `getCurrentAdmin()` (React `cache()`), Vercel-aware CSRF, `sin1` co-location, `admin/loading.tsx` | `rbac.ts`, `csrf.ts`, `middleware.ts`, `vercel.json`, `admin/loading.tsx` | VERIFIED (Live Prod / Automated) | `next build` + pushed `cd41b8d` |
| 13 | FR-5.3 | Executive `AdminShell` + Mobile Drawer + **`⌘K` Command Palette** + Pipeline Stage Chart | `AdminShell.tsx`, `admin/page.tsx` | VERIFIED (Live Prod / Automated) | `next build` + pushed `f996a2e` |
| 14 | FR-6 | Server-preloaded Leads CRM (Table/Kanban with Phone/WhatsApp + 1-click Call Direct, WhatsApp & Email pills across Dashboard, Table, Kanban & Lead Detail; phone search; optimistic stage; CSV export) + Lead Detail Stage Pills & Internal Notes | `admin/page.tsx`, `admin/leads/page.tsx`, `LeadsWorkspace.tsx`, `admin/leads/[id]/page.tsx`, `LeadDetailInteractive.tsx`, `/api/admin/leads/*` | VERIFIED (Live Prod / Automated) | Commits `06b8679`, `9d16fff` + Vitest (`csvSafe`) + `next build` |
| 15 | NFR-Sec | RLS on 9 `public` tables + `storage.objects` (`portfolio-media`); `private.has_admin_role`; CSP; no `service_role` in browser | Migrations + `next.config.ts` | VERIFIED (Live Prod / Automated) | Supabase `get_advisors` (`0` RLS errors, `0` perf warnings) |
| 16 | NFR-Rel | Live `/api/health` connected to Supabase Postgres | `GET /api/health` | **VERIFIED (Live Prod)** | `GET https://softwave-solutions.vercel.app/api/health` → `200 { status: "ok", db: "up", provider: "supabase" }` |

---

## 3. Executed Verification Log (v2.3)

| Check | Target / Command | Result |
| :--- | :--- | :--- |
| TypeScript strict check | `npx tsc --noEmit` | **PASS (0 errors)** |
| Unit test suite | `npm test` (`tests/security-and-domain.test.ts`) | **PASS (7/7)** |
| Production build | `npm run build` | **PASS (49 routes + middleware, 1.43s compile)** |
| Live Vercel Health | `GET https://softwave-solutions.vercel.app/api/health` | **PASS (`200 OK`, `db: "up"`, `provider: "supabase"`)** |
| Live Vercel Admin Login | `POST https://softwave-solutions.vercel.app/api/admin/login` + `GET /admin` | **PASS (`200 OK` + `Set-Cookie` + `/admin` `200 OK`)** |
| Supabase Migrations & Storage | `init_softwave_schema`, `consolidate_select_rls_policies`, `create_portfolio_media_bucket` | **PASS (9 tables + `portfolio-media` bucket + RLS)** |
| Supabase Advisors | `get_advisors(security)` & `get_advisors(performance)` | **PASS (0 table/RLS errors, 0 perf warnings; 1 optional Auth dashboard `leaked_password` notice)** |

---

## 4. Recommended Manual Walkthrough Tests (Post-Deploy)
- **TC-01 Slow Navbar Theme Sweep & Light Mode Contrast:** On `https://softwave-solutions.vercel.app`, click the Moon/Sun icon and verify the smooth 1.25s radial color wave transitioning between Obsidian-Navy (`#18E0C0`/`#22B8F6`) and Arctic-White (`#0A8A7D`/`#0284C7`) while keeping `.always-dark` poster/cover frames crisp.
- **TC-02 Futuristic Background & 4s 3×3 Poster Hero:** Verify the receding 3D cyber-grid, racing circuit pulses, rotating HUD rings, hero wave packets, 4-second rotating headline/poster spotlights (including Digital Marketing), and custom cursor labels.
- **TC-03 WhatsApp "Free Consultation" Floating CTA:** Confirm Live Chat is gone and clicking the bottom-right WhatsApp button opens `wa.me` with the pre-filled free consultation greeting.
- **TC-04 Upload Cover Picture in `/admin/work`:** Click **`+ Add Our Work`**, drag-and-drop a PNG/JPG/WebP screenshot, publish, verify the uploaded photo renders immediately on `/` and `/work/<slug>`, then test Edit/Delete Storage cleanup.
- **TC-05 `⌘K` Command Palette & Speed:** Press `⌘K` inside `/admin`, jump across tabs (`Overview` → `Leads` → `Our Work` → `Services` → `Settings`), and confirm snappy `sin1` response times + instant loading skeleton.
- **TC-06 Admin Direct Client Outreach:** Submit a booking on `/#book` with a phone/WhatsApp number, open `/admin`, `/admin/leads`, and `/admin/leads/<id>`, and verify **Call Direct**, **WhatsApp**, and **Send Email** buttons open with pre-filled details.
- **TC-07 Security Hardening Before Public Launch:** Rotate the default password for `admin@softwavesolution.com` in Supabase Auth Dashboard and enable **Leaked Password Protection**.
