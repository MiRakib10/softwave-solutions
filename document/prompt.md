# Master Build Prompt — Softwave Solutions (v2.3)
## Production Next.js 15 + Supabase + Vercel `sin1` + Futuristic Digital Motion + Executive Admin OS

Build and maintain the **Softwave Solutions** Digital Engineering & AI Studio web platform using **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Supabase** (PostgreSQL 17, Auth, Storage, RLS), deployed to **Vercel** in region **`sin1` (Singapore)**, following [design.md](./design.md).

---

## 1. Visual Theme, Brand & Motion System
- **Brand Name:** Always **`Softwave Solutions`** (`SOFTWAVE • SOLUTIONS` in the navbar with a sea-green dot) using `public/images/logo-name.png` and the **3×3 9-capability poster** `public/images/cover-softwave.png` (Mobile Apps, Web Development, Backend & API, Cloud & Deployment, **ML & Deep Learning**, **AI Solutions**, **Agentic AI**, **Digital Marketing**, Maintenance & Bug Fixing).
- **Logo-Aligned Sea-Green & Ocean-Blue Dual Palette (NO Cyber-Lime `#C8FF3E`):**
  - Dark default (`:root`): `--bg-primary: #070B12`, `--bg-card: #0E1420`, `--text-primary: #F4F7FB`, `--text-muted: #93A3B8`, `--accent: #18E0C0`, `--accent-secondary: #22B8F6`, `--accent-text: #04101C`.
  - Light mode (`html.light`): `--bg-primary: #F4F8FC`, `--bg-card: #FFFFFF`, `--text-primary: #07192C`, `--text-muted: #475E75`, `--accent: #0A8A7D`, `--accent-secondary: #0284C7`, `--accent-text: #FFFFFF`. Preserve `.always-dark` frames on the navy hero poster and dark portfolio covers.
  - Fonts: `Space Grotesk` (display), `Inter` (body), `JetBrains Mono` (telemetry & metadata).
- **Clean Public Navbar (`Navbar.tsx`):**
  - Sticky `72px` `.glass-nav` with logo + `SOFTWAVE • SOLUTIONS`, links (`Services`, `Engagement`, `Work`, `Book Call`, `Contact`), **slow 1.25-second radial Light/Dark theme sweep** (`startViewTransition` circle wave from button coordinates + `.theme-transitioning` fallback + `localStorage` persistence), and `Book Appointment ↗`.
  - **NEVER add an Admin link or USD/BDT currency switcher to the public navbar.** Keep the Admin login link quietly in the footer and at `/admin/login`.
- **Futuristic Technology Digital Abstract Background & Hero Motion:**
  - `AmbientBackdrop.tsx` (mounted in `(public)/layout.tsx`): Fixed full-viewport canvas rendering receding 3D perspective cyber-grid horizon, procedural 45°/90° digital circuit traces with racing luminous pulses, counter-rotating holographic HUD rings, floating hexagons, interconnected abstract digital mesh, fiber-optic light streaks, plus 3 drifting aurora orbs & subtle readability vignette. Pauses cleanly on `visibilitychange` and `prefers-reduced-motion`.
  - `SoftwaveWaveCanvas.tsx` (in Hero): 4 flowing pointer-reactive sea-green/ocean-blue sine ribbons + traveling wave packets + neural constellation filaments + magnetic pointer tethers + ambient & click sonar ripples.
  - `SoftwaveHeroStage.tsx` (NO code-typing editor): 5/7 split pairing a synchronized **4-second (`4000ms`)** auto-rotating editorial headline & 4 interactive capability pills with the floating, 3D-tilting **3×3 Poster** (`public/images/cover-softwave.png`) featuring glowing spotlight rings, scanline beam, and 4-dot HUD.
  - `CustomCursor.tsx` & `SoftwaveMotion.tsx`: Adaptive desktop cursor with hover labels (`BOOK`, `WORK`, `EXPLORE`, `VIEW`, `THEME`) + click ripples, `[data-sw-reveal]` scroll reveals, `.sw-spotlight` card illumination, and `#18E0C0` top scroll progress bar.

---

## 2. Public Features
- **Hero, Marquee & Metrics:** Dynamic counts from Supabase + infinite sea-green/ocean-blue capabilities marquee (including ML & Deep Learning, Agentic AI Systems, Digital Marketing).
- **Services (`#services`) & Engagement Models (`#about`):** Live Supabase cards with interactive Service Detail Modal + `/services/[slug]` SEO route; 3 engagement models pre-filling `#book`.
- **Case Studies (`#work`):** Filterable grid displaying Supabase Storage cover images (or 6 gradient presets), interactive Case Study Detail Modal, `/work/[slug]` sanitized Markdown (`react-markdown` + `rehype-sanitize`), JSON-LD, and dynamic OG image.
- **Inline Booking (`#book`):** Live Supabase `POST /api/intake` with Zod `.strict()`, automatic local BD (`01XXXXXXXXX` → `+8801XXXXXXXXX`) & international phone normalization, same-origin CSRF origin check, graceful Turnstile fallback (auto-enforcing Cloudflare `siteverify` when both keys are set), deterministic confirmation token signing, BST time slot pills, USD/BDT normalization, and `SW-XXXXXX` confirmation code.
- **Floating Conversion CTA (`FloatingWidgets.tsx`):** **No Live Chat widget.** Render a prominent **WhatsApp "Free Consultation"** floating button featuring the official green WhatsApp logo SVG (`#25D366`), pulsing online dot, and pre-filled `wa.me` template from `site_settings`.

---

## 3. Fast Executive Admin Panel (`SOFTWAVE • OS` at `/admin/*`)
- **Server-Side Manual Login (`/admin/login` → `POST /api/admin/login`):**
  - Reads Supabase env vars at runtime, signs in via `signInWithPassword` with an in-memory merged cookie jar, checks `public.admin_users` (`is_active = true`), attaches SSR `Set-Cookie` headers, and redirects via `window.location.assign("/admin")`.
- **Unified Obsidian-Navy + Sea-Green/Ocean-Blue Admin Shell (`AdminShell.tsx`):**
  - Sticky desktop sidebar (`Overview`, `Leads & Calls`, `Our Work & Pics`, `Services CMS`, `Site Settings`) + mobile drawer, live lead badge, persistent `+ Add Our Work` CTA, and **`⌘K` / `Ctrl+K` Command Palette**.
- **Our Work & Pics CMS (`/admin/work`):**
  - Drag-and-drop image upload (`POST /api/admin/uploads/work-image` → Supabase Storage `portfolio-media`, PNG/JPG/WebP/AVIF <= 5 MB, SVG blocked) + URL/preset fallback, Add/Edit/Delete modals, optimistic Publish/Draft toggles, automatic orphan Storage cleanup, and 1-click Copy Live Link.
- **Leads CRM (`/admin/leads`, `/admin/leads/[id]`) & Direct Outreach:** Server-preloaded Table + Kanban displaying client **Phone / WhatsApp** and email with 1-click **Call Direct (`tel:`)**, **WhatsApp (`wa.me`)**, and **Send Email (`mailto:`)** actions on `/admin`, Table, Kanban, and Lead Detail; instant search across ref/name/email/phone/company; optimistic stage updates; manual lead creation (including phone); formula-safe CSV export; and Lead Detail interactive stage pills + Internal Notes Composer (`POST /api/admin/leads/[id]/notes`).
- **Services CMS (`/admin/services`) & Site Settings (`/admin/settings`):** All backed by Supabase with instant ISR cache revalidation.

---

## 4. Performance & Security Guardrails
- `vercel.json` with `{ "regions": ["sin1"] }` co-located with Supabase `ap-southeast-1`.
- Wrap `getCurrentAdmin()` in React `cache()`, keep `middleware.ts` lightweight (`getSession()` only when `sb-*` cookie exists on `/admin/*`), and provide `src/app/admin/loading.tsx`.
- Enable RLS on all 9 `public` tables and `storage.objects` (`portfolio-media`); use `private.has_admin_role(text[])`; never expose `service_role` in browser code or commit `.env.local`.
- Always verify with `npx tsc --noEmit`, `npm test`, and `npm run build`.
