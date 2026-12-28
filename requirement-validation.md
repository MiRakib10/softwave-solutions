# Requirements Validation — v2.1
## Softwave Solutions — Production Verification & Test Matrix

| Field | Details |
| :--- | :--- |
| **Version** | 2.1, validating [document/prd.md](./document/prd.md) v2.1 against [document/architecture.md](./document/architecture.md), [document/database.md](./document/database.md), [document/api-spec.md](./document/api-spec.md), and [document/dfd.md](./document/dfd.md) |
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
| 2 | FR-1.2 | Slow 1.25s radial Light/Dark theme sweep + `localStorage` | `Navbar.tsx`, `globals.css` | IMPLEMENTED (Manual UI Clickthrough Pending) | `next build` + TC-01 |
| 3 | FR-1.3 | Softwave wave canvas + Live Code-to-Product Hero (5s cycle, slow 1-char typing) + Living 2×4 Poster (5s spotlights + 3D tilt) | `SoftwaveWaveCanvas.tsx`, `SoftwaveHeroStage.tsx`, `cover-softwave.png` | IMPLEMENTED (Manual UI Clickthrough Pending) | `next build` + TC-02 |
| 4 | FR-1.4 | Interactive Custom Cursor (`BOOK`, `WORK`, `CODE`, `EXPLORE`, `VIEW`, `THEME`) + click ripple | `CustomCursor.tsx`, `globals.css` | IMPLEMENTED (Manual UI Clickthrough Pending) | `next build` + TC-02 |
| 5 | FR-2.1–2.2 | Services Grid + Detail Modal + Engagement Models + `/services/[slug]` | `HomeInteractive.tsx`, `public.services` | VERIFIED (Live Prod / Automated) | 4 seeded services + `next build` |
| 6 | FR-3.1–3.2 | Filterable Case Studies + Direct Cover Photo Upload (`portfolio-media`, 5 MB, SVG blocked, orphan cleanup) | `WorkCmsWorkspace.tsx`, `POST /api/admin/uploads/work-image`, `/api/admin/work/*` | VERIFIED (Live Prod / Automated) | Bucket + RLS migration applied + `next build` |
| 7 | FR-3.3 | Sanitized Markdown (`rehype-sanitize`), JSON-LD, dynamic OG image | `/work/[slug]/page.tsx`, `opengraph-image.tsx` | IMPLEMENTED (Manual UI Clickthrough Pending) | `next build` + TC-04 |
| 8 | FR-4 | Inline `#book` form + `POST /api/intake` (Zod `.strict()`, `SW-XXXXXX`, FX normalization, signed token) | `HomeInteractive.tsx`, `/api/intake`, `public.leads` | VERIFIED (Live Prod / Automated) | Vitest 7/7 + `next build` |
| 9 | FR-5.1 | Server-side manual login (`POST /api/admin/login`) + SSR cookies + active `admin_users` check | `/api/admin/login/route.ts`, `/admin/login/page.tsx` | **VERIFIED (Live Prod)** | Live `POST https://softwave-solutions.vercel.app/api/admin/login` → `200 OK`; `GET /admin` → `200 OK` |
| 10 | FR-5.2 | Deduplicated `getCurrentAdmin()` (React `cache()`), Vercel-aware CSRF, `sin1` co-location, `admin/loading.tsx` | `rbac.ts`, `csrf.ts`, `middleware.ts`, `vercel.json`, `admin/loading.tsx` | VERIFIED (Live Prod / Automated) | `next build` + pushed `cd41b8d` |
| 11 | FR-5.3 | Executive `AdminShell` + Mobile Drawer + **`⌘K` Command Palette** + Pipeline Stage Chart | `AdminShell.tsx`, `admin/page.tsx` | VERIFIED (Live Prod / Automated) | `next build` + pushed `cd41b8d` |
| 12 | FR-6.1 | Server-preloaded Leads CRM (Table/Kanban, optimistic stage, CSV export) + Lead Detail Stage Pills & Internal Notes | `admin/leads/page.tsx`, `LeadsWorkspace.tsx`, `LeadDetailInteractive.tsx`, `/api/admin/leads/[id]/notes` | VERIFIED (Live Prod / Automated) | Vitest (`csvSafe`) + `next build` |
| 13 | FR-6.2 | Supabase Realtime Live Chat Drawer + `/admin/chat` Inbox + 1-click Convert to Lead | `FloatingWidgets.tsx`, `AdminChatInbox.tsx`, `/api/admin/chat/*` | IMPLEMENTED (Manual UI Clickthrough Pending) | `next build` + TC-07 |
| 14 | NFR-Sec | RLS on 9 `public` tables + `storage.objects` (`portfolio-media`); `private.has_admin_role`; CSP; no `service_role` in browser | Migrations + `next.config.ts` | VERIFIED (Live Prod / Automated) | Supabase `get_advisors` (`0` RLS errors, `0` perf warnings) |
| 15 | NFR-Rel | Live `/api/health` connected to Supabase Postgres | `GET /api/health` | **VERIFIED (Live Prod)** | `GET https://softwave-solutions.vercel.app/api/health` → `200 { status: "ok", db: "up", provider: "supabase" }` |

---

## 3. Executed Verification Log (v2.1)

| Check | Target / Command | Result |
| :--- | :--- | :--- |
| TypeScript strict check | `npx tsc --noEmit` | **PASS (0 errors)** |
| Unit test suite | `npm test` (`tests/security-and-domain.test.ts`) | **PASS (7/7)** |
| Production build | `npm run build` | **PASS (49 routes + middleware)** |
| Live Vercel Health | `GET https://softwave-solutions.vercel.app/api/health` | **PASS (`200 OK`, `db: "up"`, `provider: "supabase"`)** |
| Live Vercel Admin Login | `POST https://softwave-solutions.vercel.app/api/admin/login` + `GET /admin` | **PASS (`200 OK` + `Set-Cookie` + `/admin` `200 OK`)** |
| Supabase Migrations & Storage | `init_softwave_schema`, `consolidate_select_rls_policies`, `create_portfolio_media_bucket` | **PASS (9 tables + `portfolio-media` bucket + RLS)** |
| Supabase Advisors | `get_advisors(security)` & `get_advisors(performance)` | **PASS (0 table/RLS errors, 0 perf warnings; 1 optional Auth dashboard `leaked_password` notice)** |

---

## 4. Recommended Manual Walkthrough Tests (Post-Deploy)
- **TC-01 Slow Navbar Theme Sweep:** On `https://softwave-solutions.vercel.app`, click the Moon/Sun icon and verify the smooth 1.25s radial color wave across Dark and Light modes.
- **TC-02 Code-to-Product & Poster Animations:** Verify the 5s auto-cycle, slow 1-character code typing, 3 igniting architecture blocks, glowing poster icon spotlight rings, and custom cursor labels.
- **TC-03 Upload Cover Picture in `/admin/work`:** Click **`+ Add Our Work`**, drag-and-drop a PNG/JPG/WebP screenshot, publish, verify the uploaded photo renders immediately on `/` and `/work/<slug]`, then test Edit/Delete Storage cleanup.
- **TC-04 `⌘K` Command Palette & Speed:** Press `⌘K` inside `/admin`, jump across tabs (`Overview` → `Leads` → `Our Work` → `Services` → `Settings`), and confirm snappy `sin1` response times + instant loading skeleton.
- **TC-05 Lead Detail Notes & Optimistic Stage:** Open a lead in `/admin/leads/<id>`, click a stage pill, add an internal note, and verify instant update + persistence on reload.
- **TC-06 Security Hardening Before Public Launch:** Rotate the default password for `admin@softwavesolution.com` in Supabase Auth Dashboard and enable **Leaked Password Protection**.
- **TC-07 Realtime Live Chat Round-Trip:** Start a visitor chat in an incognito tab and reply from `/admin/chat` to confirm instant delivery + 1-click Convert to Lead.
