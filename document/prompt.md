# Master Build Prompt — Softwave Solutions (v2.1)
## Production Next.js 15 + Supabase + Vercel `sin1` + Executive Admin OS

Build and maintain the **Softwave Solutions** Digital Engineering & AI Studio web platform using **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL 17, Auth, Storage, Realtime, RLS), deployed to **Vercel** in region **`sin1` (Singapore)**.

---

## 1. Visual Theme, Brand & Motion System
- **Brand Name:** Always **`Softwave Solutions`** (`SOFTWAVE • SOLUTIONS` in the navbar with a cyber-lime dot) using `public/images/logo-name.png` and the updated 2×4 capability poster `public/images/cover-softwave.png` (featuring Mobile Apps, Web Development, Backend & API, Cloud & Deployment, **ML & Deep Learning**, **AI Solutions**, **Agentic AI**, and Maintenance).
- **Liko-Inspired Obsidian + Cyber-Lime Palette:**
  - Dark default (`html.dark`): `--bg-primary: #0A0A0C`, `--bg-card: #111115`, `--text-primary: #F4F4F0`, `--text-muted: #9A9AA3`, `--accent: #C8FF3E`.
  - Light toggle (`html.light`): `--bg-primary: #F7F7F3`, `--bg-card: #FFFFFF`, `--text-primary: #0E0E11`.
  - Fonts: `Space Grotesk` (display), `Inter` (body), `JetBrains Mono` (code & metadata).
- **Clean Public Navbar (`Navbar.tsx`):**
  - Sticky `72px` `.glass-nav` with logo + `SOFTWAVE • SOLUTIONS`, links (`Services`, `Engagement`, `Work`, `Book Call`, `Contact`), **slow 1.25-second radial Light/Dark theme sweep** (`startViewTransition` circle wave from button coordinates + `.theme-transitioning` fallback + `localStorage` persistence), and `Book Appointment ↗`.
  - **NEVER add an Admin link or USD/BDT currency switcher to the public navbar.** Keep the Admin login link quietly in the footer and at `/admin/login`.
- **Creative Software-Company Animations:**
  - `SoftwaveWaveCanvas.tsx`: interactive flowing cyber-lime/cyan sine waves + signal dots.
  - `SoftwaveHeroStage.tsx`: **Live Code-to-Product Hero** cycling every **5 seconds** across 4 blueprints (*Web & SaaS*, *Agentic AI*, *ML & Deep Learning*, *Mobile & Cloud*) with slow 1-character typing (~4.2s), pulsing energy conduits, and 3 igniting architecture blocks + full-width **Interactive 2×4 Poster** with 5s auto-rotating glowing icon spotlight rings, 3D tilt, and 4-dot HUD.
  - `CustomCursor.tsx`: desktop precision dot + spring-lagged ring + ambient glow + morphing labels (`BOOK`, `WORK`, `CODE`, `EXPLORE`, `VIEW`, `THEME`) + click ripples.
  - `SoftwaveMotion.tsx`: `[data-sw-reveal]` scroll reveals, `.sw-spotlight` hover illumination, and top `#C8FF3E` scroll-progress hairline.

---

## 2. Public Features
- **Hero, Marquee & Metrics:** Dynamic counts from Supabase + infinite `#C8FF3E` marquee.
- **Services (`#services`) & Engagement Models (`#about`):** Live Supabase cards with interactive Service Detail Modal + `/services/[slug]` SEO route; 3 engagement models pre-filling `#book`.
- **Case Studies (`#work`):** Filterable grid displaying Supabase Storage cover images (or 6 gradient presets), interactive Case Study Detail Modal, `/work/[slug]` sanitized Markdown (`react-markdown` + `rehype-sanitize`), JSON-LD, and dynamic OG image.
- **Inline Booking (`#book`):** Live Supabase `POST /api/intake` with Zod `.strict()`, BST time slot pills, USD/BDT normalization, `SW-XXXXXX` confirmation code, and Turnstile/Redis protection.
- **Floating Widgets:** WhatsApp CTA + Supabase Realtime Live Chat Drawer gated by `site_settings`.

---

## 3. Fast Executive Admin Panel (`SOFTWAVE • OS` at `/admin/*`)
- **Server-Side Manual Login (`/admin/login` → `POST /api/admin/login`):**
  - Reads Supabase env vars at runtime, signs in via `signInWithPassword` with an in-memory merged cookie jar, checks `public.admin_users` (`is_active = true`), attaches SSR `Set-Cookie` headers, and redirects via `window.location.assign("/admin")`.
- **Unified Obsidian + Cyber-Lime Admin Shell (`AdminShell.tsx`):**
  - Sticky desktop sidebar + mobile drawer, live nav badges, persistent `+ Add Our Work` CTA, and **`⌘K` / `Ctrl+K` Command Palette**.
- **Our Work & Pics CMS (`/admin/work`):**
  - Drag-and-drop image upload (`POST /api/admin/uploads/work-image` → Supabase Storage `portfolio-media`, PNG/JPG/WebP/AVIF <= 5 MB, SVG blocked) + URL/preset fallback, Add/Edit/Delete modals, optimistic Publish/Draft toggles, automatic orphan Storage cleanup, and 1-click Copy Live Link.
- **Leads CRM (`/admin/leads`, `/admin/leads/[id]`):** Server-preloaded Table + Kanban, instant search/filter, optimistic stage updates, manual lead creation, formula-safe CSV export, and Lead Detail interactive stage pills + Internal Notes Composer (`POST /api/admin/leads/[id]/notes`).
- **Live Chat (`/admin/chat`), Services CMS (`/admin/services`), Site Settings (`/admin/settings`):** All backed by Supabase with instant ISR cache revalidation.

---

## 4. Performance & Security Guardrails
- `vercel.json` with `{ "regions": ["sin1"] }` co-located with Supabase `ap-southeast-1`.
- Wrap `getCurrentAdmin()` in React `cache()`, keep `middleware.ts` lightweight (`getSession()` only when `sb-*` cookie exists on `/admin/*`), and provide `src/app/admin/loading.tsx`.
- Enable RLS on all 9 `public` tables and `storage.objects` (`portfolio-media`); use `private.has_admin_role(text[])`; never expose `service_role` in browser code or commit `.env.local`.
- Always verify with `npx tsc --noEmit`, `npm test`, and `npm run build`.
