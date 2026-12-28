# Agent Engineering Guide — Softwave Solutions (v2.1)

Follow these non-negotiable rules whenever editing, debugging, or deploying this repository.

---

## 1. Live Infrastructure & Scope
- **Production URL:** `https://softwave-solutions.vercel.app` (Vercel region **`sin1`** via `vercel.json`)
- **GitHub Repository:** `https://github.com/MiRakib10/softwave-solutions` (`origin` on branch `main`; auto-deploys to Vercel Production)
- **Supabase Project:** `softwave-solution` (`muximrqhwuahkpxootrf`, region `ap-southeast-1`, PostgreSQL 17)
- **Strict Project Isolation:** **NEVER** inspect, migrate, or modify any other project in the user's Supabase or Vercel organizations (such as `realtor-minhaz`).

---

## 2. UI, Brand & Motion Invariants
- **Brand Name:** Always **`Softwave Solutions`** (plural) across UI, metadata, and `public.site_settings`.
- **Clean Public Navbar (`src/components/public/Navbar.tsx`):** **NEVER** add an Admin link or USD/BDT currency switcher to the public navbar. Keep the slow **1.25s** radial Light/Dark theme toggle (`startViewTransition` + `.theme-transitioning` fallback).
- **Hero & Poster Timing (`src/components/public/SoftwaveHeroStage.tsx`):**
  - Both Live Capabilities (Headline + Live Code-to-Product) and the Poster spotlights auto-transition on a **5-second (`5000ms`)** cycle with slow 1-character code typing (~4.2s).
  - Preserve `public/images/logo-name.png` and the updated 2×4 `public/images/cover-softwave.png` (including ML & Deep Learning, AI Solutions, Agentic AI).
- **Admin Theme Consistency:** Keep all `/admin/*` views in the unified dark Obsidian (`#0A0A0C`) + Charcoal (`#111115`) + Cyber-Lime (`#C8FF3E`) executive design system (no unstyled white tables).

---

## 3. Supabase, Auth & Storage Security Rules
- **No `service_role` in Browser:** Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) may be exposed to the browser; never commit `.env.local`.
- **Server-Side Admin Login:** Keep manual authentication routed through `POST /api/admin/login` (runtime env resolution, merged cookie jar for immediate `admin_users` check, `Set-Cookie` on response, `window.location.assign("/admin")`).
- **RLS Discipline:**
  - Keep RLS enabled on all 9 `public` tables and `storage.objects` (`portfolio-media`).
  - Never use deprecated `auth.role()` or editable `user_metadata` in RLS policies; use `TO anon` / `TO authenticated`, `(SELECT auth.uid())`, and `private.has_admin_role(text[])`.
  - Keep `SELECT` policies consolidated (no duplicate permissive policies per role/table).
- **Storage Uploads (`portfolio-media`):** Allow only `PNG`, `JPEG`, `WebP`, `AVIF` (`<= 5 MB`); reject `.svg`; delete replaced/deleted `cover_object_key` objects automatically.
- **CSRF Origin Matching (`src/lib/security/csrf.ts`):** Always allow same-origin requests matching `x-forwarded-host`, `host`, `req.nextUrl.origin`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, and `NEXT_PUBLIC_SITE_URL`.

---

## 4. Performance Rules (Admin & Public)
- Keep `vercel.json` pinned to `["sin1"]` so Vercel Functions stay co-located with Supabase `ap-southeast-1`.
- Keep `getCurrentAdmin()` wrapped in React `cache()` in `src/lib/auth/rbac.ts`.
- Keep `src/middleware.ts` lightweight (skip `/admin/login` & `/api/*`; only refresh via `getSession()` when an `sb-*` cookie is present).
- Server-preload data in Admin pages (e.g. `src/app/admin/leads/page.tsx`) and preserve optimistic UI updates + `src/app/admin/loading.tsx`.
- Every CMS write (`/api/admin/work`, `/api/admin/services`, `/api/admin/settings/site`) must call both tag revalidation and `revalidatePath("/")`.

---

## 5. Verification Before Every Push
Run and confirm all checks pass before pushing to `main`:
```bash
npx tsc --noEmit
npm test
npm run build
```
After pushing to `MiRakib10/softwave-solutions`, verify live production health:
```bash
curl -sS https://softwave-solutions.vercel.app/api/health
```
