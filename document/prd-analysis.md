# PRD & Architecture Evolution Analysis — v2.1
## Softwave Solutions — v1.0 Draft → v1.1 MongoDB → v2.0 Supabase → v2.1 Production Vercel

| Field | Details |
| :--- | :--- |
| **Version** | 2.1 (Live Production Verified on `https://softwave-solutions.vercel.app`) |
| **Purpose** | Documents every architectural defect, UX bottleneck, and Vercel deployment pitfall caught and resolved through live production verification. |

---

## 1. Major Issues Resolved (v1.0 → v2.1)

| Issue / Bottleneck | Impact | Final Resolution (v2.1) |
| :--- | :--- | :--- |
| **Complex Auth & Separate Chat Server (v1.1)** | Required Google OAuth setup + standalone Socket.IO host. | Replaced with **Supabase Auth manual email/password** (`/admin/login`) and **Supabase Realtime** (`postgres_changes` + Broadcast). |
| **Navbar Clutter** | Public navbar exposed `Admin` and `USD / BDT` controls. | Removed both from `Navbar.tsx`; added a **slow 1.25s radial Light/Dark theme sweep** (`startViewTransition` + fallback). |
| **Vercel Client Login & CSRF Failures** | Browser-only login masked missing env vars as `"Could not reach authentication service"`, `router.push` raced auth cookies, and CSRF rejected `.vercel.app` hosts. | Added server-side **`POST /api/admin/login`** with merged in-memory cookie jar, hard `window.location.assign("/admin")`, runtime env diagnostics, and dynamic Vercel host matching in `csrf.ts`. |
| **Admin Panel Latency (~1.5s–2.2s/click)** | Default Vercel `iad1` (US East) ↔ Supabase `ap-southeast-1` (~220ms RTT) × 5 sequential auth/data hops + client-side Leads fetch. | Pinned Vercel Functions to **`sin1` (Singapore)** in `vercel.json`, wrapped `getCurrentAdmin()` in React `cache()`, trimmed middleware to `getSession()` on `/admin/*` only, preloaded Leads via SSR, added `admin/loading.tsx` skeleton, and added optimistic `0ms` UI toggles. |
| **Static White Admin CMS Tables & No Photo Upload** | `/admin/work`, `/admin/services`, `/admin/settings` were read-only white tables with Mongoose-era API routes and no image uploader. | Created Supabase Storage bucket **`portfolio-media`** with admin RLS, migrated Work/Services/Settings/Notes APIs to Supabase, and redesigned the entire Admin Panel in dark Obsidian/Lime with drag-and-drop cover uploads + `⌘K` Command Palette. |
| **Multiple Permissive RLS Policies** | Supabase Performance Advisor flagged duplicate `SELECT` policies on `services` and `case_studies`. | Consolidated into single per-role policies (`anon` vs `authenticated`) via migration `consolidate_select_rls_policies`. |

---

## 2. Production Hardening Checklist (Remaining Optional Items)
1. **Rotate Default Seeded Admin Password:** Change the password for `admin@softwavesolution.com` inside Supabase Dashboard → Authentication → Users.
2. **Enable Leaked Password Protection:** Toggle on in Supabase Dashboard → Authentication → Settings (resolves the 1 optional Supabase Security Advisor warning).
3. **Production Abuse Protection & Emails:** Add production `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `UPSTASH_REDIS_REST_*`, and `RESEND_API_KEY` in Vercel Environment Variables when scaling public traffic.
4. **Legacy File Cleanup (Optional):** Earlier v1.1 Mongoose/Socket.IO prototype files (`src/lib/db/models/*`, `apps/chat-server/*`) are unused by the live runtime and can be deleted whenever convenient.
