# Agent Engineering Guide — Softwave Solutions (v2.3)

Follow these non-negotiable rules whenever editing, debugging, or deploying this repository.

---

## 1. Live Infrastructure & Scope
- **Production URL:** `https://softwave-solutions.vercel.app` (Vercel region **`sin1`** via `vercel.json`)
- **GitHub Repository:** `https://github.com/MiRakib10/softwave-solutions` (`origin` on branch `main`; auto-deploys to Vercel Production)
- **Supabase Project:** `softwave-solution` (`muximrqhwuahkpxootrf`, region `ap-southeast-1`, PostgreSQL 17)
- **Strict Project Isolation:** **NEVER** inspect, migrate, or modify any other project in the user's Supabase or Vercel organizations (such as `realtor-minhaz`).

---

## 2. UI, Brand & Motion Invariants (see [design.md](./design.md))
- **Brand Name:** Always **`Softwave Solutions`** (plural) across UI, metadata, and `public.site_settings`.
- **Logo Color Palette (NO Cyber-Lime `#C8FF3E`):**
  - Dark Mode: Obsidian-Navy `#070B12`, Card `#0E1420`, **Sea-Green `#18E0C0`** & **Ocean-Blue `#22B8F6`**.
  - Light Mode (`html.light`): Arctic-White `#F4F8FC`, Card `#FFFFFF`, Deep Navy `#07192C`, **Deep Sea-Teal `#0A8A7D`** & **Ocean-Blue `#0284C7`**. Keep `.always-dark` on the navy poster frame and dark portfolio cover cards.
- **Tailwind CSS v4 Arbitrary Utilities:** Never put spaces inside arbitrary shadow/color brackets (e.g. `shadow-[0_0_30px_rgba(24,224,192,0.6)]` — no spaces after commas).
- **Clean Public Navbar (`src/components/public/Navbar.tsx`):** **NEVER** add an Admin link or USD/BDT currency switcher to the public navbar. Keep the slow **1.25s** radial Light/Dark theme toggle (`startViewTransition` + `.theme-transitioning` fallback).
- **Hero & Poster (`src/components/public/SoftwaveHeroStage.tsx`):**
  - Do NOT re-add a code-typing editor to the top hero; keep the animated **3×3 Poster** (`public/images/cover-softwave.png` including Mobile Apps, Web Development, Backend & API, Cloud & Deployment, ML & Deep Learning, AI Solutions, Agentic AI, **Digital Marketing**, and Maintenance) paired with the synchronized **4-second (`4000ms`)** headline & spotlight cycle.
- **Layered Futuristic Background (`AmbientBackdrop.tsx` + `SoftwaveWaveCanvas.tsx`):**
  - Keep both the site-wide futuristic digital abstract canvas (`AmbientBackdrop.tsx`) and the hero kinetic wave canvas (`SoftwaveWaveCanvas.tsx`) adaptive to Dark/Light mode, hidden-tab paused, and `prefers-reduced-motion` safe.
- **Floating Conversion CTA (`FloatingWidgets.tsx`):**
  - Do NOT re-enable Live Chat in the public UI or Admin navigation unless explicitly requested. Keep the official green **WhatsApp "Free Consultation"** button (`#25D366` logo SVG + `wa.me` deep link).
- **Admin Theme Consistency:** Keep all `/admin/*` views in the unified dark Obsidian-Navy (`#070B12`) + Slate (`#0E1420`) + Sea-Green/Ocean-Blue (`#18E0C0` / `#22B8F6`) executive design system.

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
- **Graceful Intake Verification (`turnstile.ts` & `tokens.ts`):** Never hard-fail production bookings when optional `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, or `CONFIRMATION_TOKEN_SECRET` env vars are omitted on Vercel; always normalize local BD (`01XXXXXXXXX` → `+8801XXXXXXXXX`) and international phone numbers so client contact numbers persist for Admin **Call Direct / WhatsApp / Email** actions.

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
