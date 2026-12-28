# AGENT.md — Universal Instructions for All AI Agents (v2.0)
## Softwave Solution — Next.js 15 + Supabase + Obsidian/Cyber-Lime Liko Studio

> **Purpose:** Universal operating rules for every AI coding agent working in this repository. Read this before editing code or running database changes.

---

## 1. Project Identity & Specs (`document/`)
- **Live Stack:** Next.js 15 (App Router), TypeScript (strict), Tailwind CSS v4, **Supabase** (`@supabase/supabase-js`, `@supabase/ssr` — Postgres 17, Auth Email/Password, Realtime, RLS), Zod, `react-markdown` + `rehype-sanitize`, Resend, Upstash Redis, Cloudflare Turnstile.
- **Live Supabase Project:** `softwave-solution` (`muximrqhwuahkpxootrf`, `ap-southeast-1`). **Never touch other projects in the user's Supabase org (such as `realtor-minhaz`).**
- **Spec Precedence (inside `document/`):**
  1. `document/prd.md` (v2.0 — Product requirements & UI rules)
  2. `document/architecture.md` (v2.0 — System topology, ADRs, CSP, caching)
  3. `document/database.md` (v2.0 — PostgreSQL 17 tables, indexes, RLS policies)
  4. `document/api-spec.md` (v2.0 — REST endpoints & Supabase Realtime protocol)
  5. `document/dfd.md` (v2.0 — Data flows & boundaries)
  6. `document/prompt.md` (v2.0 — Complete build prompt)

---

## 2. Hard Technical & Security Invariants (Never Violate)

### A. Supabase & PostgreSQL Best Practices
- **RLS on every `public` table:** Never create a table in `public` without `ALTER TABLE ... ENABLE ROW LEVEL SECURITY`.
- **No `auth.role()` or `user_metadata` in RLS:** Always use explicit `TO anon` / `TO authenticated` clauses and `private.has_admin_role(array[...])` (which checks `public.admin_users` with `(SELECT auth.uid())` inside the non-exposed `private` schema).
- **No multiple permissive policies** for the same role + action (consolidate `SELECT` policies for `authenticated`).
- **Every `UPDATE` policy requires both `USING` and `WITH CHECK`** (plus a matching `SELECT` policy).
- **Never expose `service_role` in browser code or `NEXT_PUBLIC_*` vars:** Frontend and SSR use `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`).
- **Run `get_advisors` (`security` + `performance`)** after any schema or RLS change.

### B. Auth, RBAC, CSRF & Input Safety
- **Manual Email/Password Admin Login:** `/admin/login` uses `supabase.auth.signInWithPassword()`. `src/middleware.ts` refreshes SSR session cookies on `/admin/*` and `/api/admin/*`.
- **Server-side RBAC:** Every `/admin/*` page calls `requireAdminPage([...])` and every `/api/admin/*` route calls `requireAdminApi(req, [...])` (which validates CSRF `Origin`, active `admin_users` row, role, and rate limit).
- **Strict Zod validation (`.strict()`)** on every API route; standard error envelope (`src/lib/security/errors.ts`) with `Cache-Control: no-store`.
- **XSS & CSV Safety:** Render Markdown strictly via `SafeMarkdown` (`react-markdown` + `rehype-sanitize`); escape CSV cells starting with `=`, `+`, `-`, `@`, `\t`, `\r` via `sanitizeCsvCell()`.
- **No PII in logs or `/book/confirmed/[code]`:** Verify confirmation tokens with `crypto.timingSafeEqual`.

### C. UI & Brand Rules
- **Theme:** Obsidian (`#0A0A0C`) + Charcoal (`#111115`) + Off-white (`#F4F4F0`) + Cyber-Lime (`#C8FF3E`) default dark mode with working Light/Dark toggle (`html.dark` / `html.light`). Fonts: `Space Grotesk`, `Inter`, `JetBrains Mono`.
- **Navbar Rule:** Keep the public navbar (`src/components/public/Navbar.tsx`) clean—**do NOT add an Admin link or USD/BDT currency switcher to the navbar**. Admin login stays quietly linked in the footer and at `/admin/login`.
- **Brand Assets:** Use `public/images/logo-name.png` for brand marks and `public/images/cover-softwave.png` (2×4 grid including **ML & Deep Learning**, **AI Solutions**, and **Agentic AI**) with `aspect-[16/9]` + `object-contain` so nothing is cropped.

---

## 3. Verification Gate (Run Before Finishing Any Task)

```bash
npx tsc --noEmit
npm test
npm run build
```

Never claim a check passed unless you ran it and observed exit code `0`. Never commit `.env.local` or secrets.
