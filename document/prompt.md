# Master Build Prompt — Softwave Solution (v2.0: Supabase + Obsidian/Cyber-Lime Liko Theme)

> **How to use:** Paste everything below the horizontal rule (`---`) into any AI coding agent to reproduce or extend this exact **Next.js 15 + Supabase + Obsidian/Cyber-Lime Liko** Softwave Solution platform.

---

You are a **Principal Full-Stack Software Engineer & Editorial UI Designer**. Build and maintain **Softwave Solution — Digital Engineering & AI Studio Platform** inside this workspace following the v2.0 specs in `document/` (`prd.md`, `architecture.md`, `database.md`, `api-spec.md`, `dfd.md`).

## 1. Tech Stack & Supabase Backend
- **Frontend & API:** Next.js 15 (App Router), TypeScript (strict), Tailwind CSS v4, Lucide Icons, Zod (`.strict()`), `react-markdown` + `rehype-sanitize`, `@vercel/analytics`.
- **Database, Auth & Realtime:** **Supabase** (`@supabase/supabase-js`, `@supabase/ssr`) — PostgreSQL 17 with Row-Level Security (RLS) on **every** `public` table, **Manual Email/Password Admin Login** (`signInWithPassword`), and **Supabase Realtime** (Postgres Changes + Broadcast) for live visitor ↔ admin chat.
- **Security & Notifications:** Publishable key only (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, never expose `service_role`), `src/middleware.ts` cookie session refresh, CSRF `Origin` checks on admin writes, Cloudflare Turnstile, Upstash Redis rate limiting, and optional Resend alerts.

## 2. Design System (Obsidian + Cyber-Lime Liko Editorial Theme)
- **Dark default (`html.dark`)** with working **Light/Dark Theme Toggle (`html.light`)**:
  - Dark: `--bg-primary: #0A0A0C`, `--bg-card: #111115`, `--text-primary: #F4F4F0`, `--text-muted: #9A9AA3`, accent `#C8FF3E` (Cyber-Lime) with `#0A0A0C` ink.
  - Light: `--bg-primary: #F7F7F3`, `--bg-card: #FFFFFF`, `--text-primary: #0E0E11`, `--text-muted: #5A5A63`.
- **Typography:** `Space Grotesk` (display headings), `Inter` (body/UI), `JetBrains Mono` (metadata, numbers, tags).
- **Brand Assets:**
  - `public/images/logo-name.png` (navbar brand mark, admin sidebar, admin login).
  - `public/images/cover-softwave.png` (hero studio poster featuring 2×4 capabilities: **Mobile Apps, Web Development, Backend & API, Cloud & Deployment, ML & Deep Learning, AI Solutions, Agentic AI, Maintenance & Bug Fixing**).
- **Clean Public Navbar:** Sticky `.glass-nav` (`72px`) with logo + `SOFTWAVE • SOLUTION` (lime dot), links (`Services`, `Engagement`, `Work`, `Book Call`, `Contact`), **Light/Dark toggle**, and `Book Appointment ↗` (`btn-accent`). **Do NOT include an Admin link or USD/BDT switcher in the navbar** (Admin stays accessible at `/admin/login` and via a quiet footer link).

## 3. Required Public Experience
1. **Hero (`#top`):** `.hero-grid-bg` dot pattern + ambient `#C8FF3E` glow, pulsing `#C8FF3E` status pill, oversized `Space Grotesk` headline, dual CTAs, framed `cover-softwave.png` (`aspect-[16/9]`, `object-contain`), and 4-column live Supabase metric bar.
2. **Infinite `#C8FF3E` Marquee:** Pauses on hover, dynamically combining Supabase services + `ML & Deep Learning` + `Agentic AI Systems`.
3. **Services (`#services`):** Numbered 3-column `.surface-card` grid synced from `public.services`, clicking opens an interactive **Service Detail Modal** (deliverables, stack, "Book This Service" scroll + preselect, and link to `/services/[slug]`).
4. **Engagement Models (`#about`):** `MODEL 01: Dedicated Dev Squad`, `MODEL 02: Fixed-Scope MVP` (*Most Popular* lime badge), `MODEL 03: AI & Modernization Sprint`, plus Core Engineering Stack pills.
5. **Case Studies (`#work`):** Live category filters (hiding empty categories), editorial cover presets (`.cover-cyber-lime`, `.cover-midnight-blue`, `.cover-obsidian-grid`, `.cover-emerald-flow`, `.cover-violet-nova`, `.cover-amber-pulse`), `#C8FF3E` impact badges, interactive **Case Study Detail Modal** + dedicated SEO pages (`/work/[slug]`, dynamic `opengraph-image.tsx`).
6. **Inline Consultation Booking (`#book`):** Date picker, Meeting Mode, **Time Slot Pill Buttons (BST)**, and Project Brief submitting to `POST /api/intake` → Supabase `public.leads` → inline Confirmation Card with `SW-XXXXXX` reference code.
7. **Footer (`#contact`) & Floating Widgets:** Closing CTA, 4 Contact Info cards, quiet `Admin Workspace` link (`/admin/login`), WhatsApp pill, and **Supabase Realtime Live Chat Drawer**.

## 4. Required Admin Workspace (`/admin/*`)
- **Manual Login (`/admin/login`):** Email + Password form (`supabase.auth.signInWithPassword`) in matching Obsidian + Cyber-Lime styling.
- **Dashboard (`/admin`):** Live Supabase KPIs (New Leads, Open Live Chats, USD Pipeline, Needs Review, Work/Services) + Recent Leads.
- **Leads CRM (`/admin/leads` & `/admin/leads/[id]`):** Table + Kanban toggle, search, stage selector, manual lead creation, formula-safe CSV export, activity timeline, WhatsApp follow-up.
- **Live Chat Inbox (`/admin/chat`):** Real-time `postgres_changes` inbox + broadcast reply + 1-click **Convert to Lead** (`source = 'LIVE_CHAT'`).
- **CMS & Settings (`/admin/work`, `/admin/services`, `/admin/settings`):** Live Supabase views protected by `requireAdminPage()` + RLS.

## 5. Verification Gate
Before finishing any change:
1. Run `npx tsc --noEmit`, `npm test`, and `npm run build` with **0 errors**.
2. Run Supabase `get_advisors` (`security` and `performance`) after any SQL/RLS change and confirm zero RLS errors or multiple-permissive-policy warnings.
