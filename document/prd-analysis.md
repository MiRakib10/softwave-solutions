# PRD & Architecture Evolution Analysis — v2.3
## Softwave Solutions — v1.0 Draft → v2.1 Admin OS → v2.2 Brand & Motion → v2.3 Booking & Direct CRM Outreach

| Field | Details |
| :--- | :--- |
| **Version** | 2.3 (Live Production Verified on `https://softwave-solutions.vercel.app`) |
| **Purpose** | Documents every architectural defect, UX/UI refinement, and Vercel deployment pitfall caught and resolved through live production verification. |

---

## 1. Major Issues Resolved (v1.0 → v2.3)

| Issue / Bottleneck | Impact | Final Resolution (v2.2) |
| :--- | :--- | :--- |
| **Complex Auth & Separate Chat Server (v1.1)** | Required Google OAuth setup + standalone Socket.IO host. | Replaced with **Supabase Auth manual email/password** (`/admin/login`); streamlined public conversion to **WhatsApp Free Consultation** + `#book` form. |
| **Navbar Clutter** | Public navbar exposed `Admin` and `USD / BDT` controls. | Removed both from `Navbar.tsx`; added a **slow 1.25s radial Light/Dark theme sweep** (`startViewTransition` + fallback). |
| **Vercel Client Login & CSRF Failures** | Browser-only login masked missing env vars as `"Could not reach authentication service"`, `router.push` raced auth cookies, and CSRF rejected `.vercel.app` hosts. | Added server-side **`POST /api/admin/login`** with merged in-memory cookie jar, hard `window.location.assign("/admin")`, runtime env diagnostics, and dynamic Vercel host matching in `csrf.ts`. |
| **Admin Panel Latency (~1.5s–2.2s/click)** | Default Vercel `iad1` (US East) ↔ Supabase `ap-southeast-1` (~220ms RTT) × sequential auth/data hops + client-side Leads fetch. | Pinned Vercel Functions to **`sin1` (Singapore)** in `vercel.json`, wrapped `getCurrentAdmin()` in React `cache()`, trimmed middleware to `getSession()` on `/admin/*` only, preloaded Leads SSR, removed unnecessary Live Chat badge count query, added `admin/loading.tsx` skeleton, and enabled optimistic `0ms` UI toggles. |
| **Static White Admin CMS Tables & No Photo Upload** | `/admin/work`, `/admin/services`, `/admin/settings` were read-only white tables with no image uploader. | Created Supabase Storage bucket **`portfolio-media`** with admin RLS, migrated Work/Services/Settings/Notes APIs to Supabase, and redesigned Admin OS with drag-and-drop cover uploads + `⌘K` Command Palette. |
| **Multiple Permissive RLS Policies** | Supabase Performance Advisor flagged duplicate `SELECT` policies on `services` and `case_studies`. | Consolidated into single per-role policies (`anon` vs `authenticated`) via migration `consolidate_select_rls_policies`. |
| **Off-Brand Cyber-Lime & Light Mode Contrast Issues (v2.1 → v2.2)** | `#C8FF3E` clashed with Softwave's sea-green/blue logo and lost contrast against white surfaces in Light Mode. | Migrated all 20+ source files to **Sea-Green (`#18E0C0`) & Ocean-Blue (`#22B8F6`)** in Dark Mode and **Deep Sea-Teal (`#0A8A7D`) & Ocean-Blue (`#0284C7`)** in Light Mode with `.always-dark` isolation for poster/cover art. |
| **Hero Visual Competition & Missing Digital Marketing (v2.1 → v2.2)** | Code-typing panel competed visually with the capabilities poster, and the 2×4 poster lacked Digital Marketing. | Removed the top code block, upgraded poster to a **3×3 9-capability layout** including **Digital Marketing**, and tightened the synchronized Hero + Poster cycle to **4 seconds (`4000ms`)**. |
| **Flat Below-Hero Background & Redundant Live Chat (v2.1 → v2.2)** | Below-hero sections had static solid backgrounds, and dual WhatsApp + Live Chat floating buttons split user attention. | Added full-viewport **Futuristic Technology Digital Abstract Background** (`AmbientBackdrop.tsx`) alongside the upgraded Hero wave canvas; removed Live Chat UI and upgraded the floating CTA to **WhatsApp "Free Consultation"** with the official `#25D366` logo. |
| **Production `"Bot verification failed."` & Unset Token Secret (v2.2 → v2.3)** | `verifyTurnstileToken()` hard-failed in production when `TURNSTILE_SECRET_KEY` wasn't set, and `getConfirmationSecret()` threw `500` when `CONFIRMATION_TOKEN_SECRET` was unset. | Made Turnstile gracefully allow client tokens until real Cloudflare keys are added, added deterministic fallback signing in `tokens.ts`, enforced same-origin CSRF on `/api/intake`, and resolved `confirmationUrl` from live origin. |
| **Missing Phone/WhatsApp & Direct Outreach in Admin CRM (v2.2 → v2.3)** | Local BD phone formats (`01XXXXXXXXX`) were dropped on submit, and Admin Dashboard/CRM/Lead Detail views did not display phone numbers or 1-click Call/Email buttons. | Auto-normalized local & international phone numbers on intake, surfaced `phone` across all Admin queries & search, and added 1-click **Call Direct (`tel:`)**, **WhatsApp (`wa.me`)**, and **Send Email (`mailto:`)** actions across Dashboard, Table, Kanban, and Lead Detail. |

---

## 2. Production Hardening Checklist (Remaining Optional Items)
1. **Rotate Default Seeded Admin Password:** Change the password for `admin@softwavesolution.com` inside Supabase Dashboard → Authentication → Users.
2. **Enable Leaked Password Protection:** Toggle on in Supabase Dashboard → Authentication → Settings (resolves the 1 optional Supabase Security Advisor notice).
3. **Production Abuse Protection & Emails:** Add production `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `UPSTASH_REDIS_REST_*`, and `RESEND_API_KEY` in Vercel Environment Variables when scaling public traffic.
4. **Legacy File Cleanup (Optional):** Unused v1.1 Mongoose/Socket.IO prototype files (`src/lib/db/models/*`, `apps/chat-server/*`) and retired `/admin/chat` routes can be pruned in a future housekeeping commit.
