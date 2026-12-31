# UI/UX Design System & Experience Specification — v2.3
## Softwave Solutions — Digital Engineering & AI Studio Platform

| Field | Details |
| :--- | :--- |
| **Version** | 2.3 (Synced with Live Production Release on `https://softwave-solutions.vercel.app`) |
| **Brand Name** | **Softwave Solutions** (`SOFTWAVE • SOLUTIONS`) |
| **Visual Direction** | Liko-inspired Editorial Agency Architecture × Futuristic Digital Abstract Motion, unified around Softwave's **Sea-Green & Ocean-Blue** logo palette |
| **Theme Support** | Dual-theme (Obsidian-Navy Dark default + Arctic-White Light mode) with a **1.25-second cinematic radial View Transition sweep** |
| **Primary Assets** | `public/images/logo-name.png` (Wordmark/Logo) • `public/images/cover-softwave.png` (3×3 9-Capability Studio Poster) |
| **Related Docs** | [prd.md](./prd.md) • [architecture.md](./architecture.md) • [database.md](./database.md) • [api-spec.md](./api-spec.md) • [dfd.md](./dfd.md) |

---

## 1. Design Philosophy & UX Goals

1. **Editorial Clarity Meets High-Tech Craft:** Combine oversized editorial typography (`Space Grotesk`) and generous whitespace with futuristic digital motion (3D cyber-grid horizon, circuit pulses, kinetic signal waves) that reinforces Softwave Solutions' identity as an AI & software engineering studio without obstructing readability.
2. **Logo-Driven Color Harmony:** Every primary accent, gradient, border glow, cursor cue, and chart bar derives directly from Softwave's **Sea-Green (`#18E0C0`)** and **Ocean-Blue (`#22B8F6`)** identity, with dedicated high-contrast Light Mode equivalents (**Deep Sea-Teal `#0A8A7D`** & **Ocean-Blue `#0284C7`**).
3. **Zero-Friction Conversion Funnel:** Every section funnels visitors smoothly toward two clear actions — **Book Free Consultation (`#book`)** or instant **WhatsApp Free Consultation** via the floating official WhatsApp button — with zero navbar clutter (no Admin link and no currency switcher in the public header).
4. **Executive-Speed Admin UX (`SOFTWAVE • OS`):** Give internal operators a dark, distraction-free command center with instant skeleton loading (`admin/loading.tsx`), `⌘K` Command Palette navigation, drag-and-drop cover image uploads, and `0ms` optimistic toggles.

---

## 2. Color Palette & Dual-Theme Token System

Defined in `src/app/globals.css`. Light mode activates via `html.light` (persisted in `localStorage`).

### 2.1 Core Semantic Tokens

| Token | Dark Mode (`:root`, Default) | Light Mode (`html.light`) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#070B12` (Deep Obsidian-Navy) | `#F4F8FC` (Crisp Arctic White) | Page canvas |
| `--bg-card` | `#0E1420` (Midnight Slate) | `#FFFFFF` (Pure White) | `.surface-card`, modals, panels |
| `--bg-card-hover` | `#141C2C` (Elevated Slate) | `#EDF4FA` (Ice Blue Tint) | Card hover & active surfaces |
| `--text-primary` | `#F4F7FB` (Cool Off-White) | `#07192C` (Deep Navy Ink) | Headings & primary copy (WCAG AAA) |
| `--text-muted` | `#93A3B8` (Cool Steel) | `#475E75` (Slate Navy) | Captions, metadata, secondary text (WCAG AA+) |
| `--border-subtle` | `rgba(255, 255, 255, 0.09)` | `rgba(7, 25, 44, 0.12)` | Hairlines, cards, section dividers |
| `--accent` | `#18E0C0` (Luminous Sea-Green) | `#0A8A7D` (Deep Sea-Teal) | Brand highlights, active tabs, badges |
| `--accent-secondary` | `#22B8F6` (Electric Ocean-Blue) | `#0284C7` (Ocean Blue) | Gradient partner, secondary telemetry |
| `--accent-text` | `#04101C` (Deep Navy) | `#FFFFFF` (Pure White) | Text on `.btn-accent` buttons |
| `--glass-bg` | `rgba(7, 11, 18, 0.82)` | `rgba(244, 248, 252, 0.88)` | Sticky glassmorphic navbar (`blur(16px)`) |
| `--input-bg` | `rgba(4, 10, 20, 0.45)` | `#F7FAFD` | Form inputs, selects, textareas |
| `--chip-bg` | `rgba(255, 255, 255, 0.06)` | `rgba(7, 25, 44, 0.06)` | Stack tags & neutral filter pills |
| `--cursor-core` | `#18E0C0` | `#0A8A7D` | Custom pointer dot & ripple border |
| WhatsApp CTA | `#25D366` (Official Brand Green) | `#25D366` (Official Brand Green) | Floating **Free Consultation** button |

### 2.2 Frame Isolation (`.always-dark`)
Visual containers with permanent dark photography or editorial artwork (the Hero 3×3 Poster frame `#040E26` and dark portfolio cover cards) carry the `.always-dark` utility class so luminous `#18E0C0` highlights and crisp white HUD overlays remain intact even when the user switches the page to Light Mode.

### 2.3 Editorial Portfolio Cover Presets (Fallback When No Custom Photo Is Uploaded)
1. `.cover-cyber-lime` — Deep Ocean-Navy radial sea-green (`#18E0C0`) & sky-blue (`#22B8F6`) glow.
2. `.cover-midnight-blue` — Indigo/sky terminal gradient.
3. `.cover-obsidian-grid` — Architectural 28px sea-green engineering grid.
4. `.cover-amber-pulse` — Warm amber/gold enterprise glow.
5. `.cover-violet-nova` — Violet/magenta AI showcase gradient.
6. `.cover-emerald-flow` — Deep teal & sea-green wave flow.

---

## 3. Typography System

Loaded via `next/font/google` in `src/app/layout.tsx` for zero layout shift (`CLS = 0`).

| Role | Font Family | Weights | Tracking / Leading | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Headings** | `Space Grotesk` (`--font-display`) | `500`, `600`, `700` | `-0.035em` / `1.02–1.15` | Hero H1 (`2.45rem → 3.55rem`), section titles (`1.875rem → 3rem`), KPI numbers, navbar wordmark |
| **Body / UI** | `Inter` (`--font-sans`) | `400`, `500`, `600`, `700` | Normal / `1.5–1.65` | Subtext, descriptions, forms, buttons, modals, CRM tables |
| **Metadata / Telemetry** | `JetBrains Mono` (`--font-mono`) | `400`, `500`, `600` | `+0.08em` to `+0.2em` (uppercase) | Section eyebrows (`// Capabilities`), `01 / 04` badges, `SW-XXXXXX` codes, tech tags, HUD labels |

---

## 4. Layout Grid, Spacing & Surface Primitives

- **Max Content Container:** `max-w-7xl` (`1280px`) with responsive horizontal gutters (`px-4 sm:px-6 lg:px-8`).
- **Sticky Navbar Height:** `72px` (`h-[72px]`, `z-50`, `.glass-nav`).
- **Section Rhythm:** Vertical padding `py-20 sm:py-28` separated by `border-b border-subtle`.
- **Breakpoints:** Mobile `< 640px` (1-col stack + hamburger menu), Tablet `640px–1023px` (2-col grids), Desktop `≥ 1024px` (12-col asymmetric hero `5/7` split, 3-col cards, 4-col metrics, sticky admin sidebar).
- **Border Radii:** `rounded-full` (pills, primary CTAs, theme toggle), `rounded-xl` (`12px` inputs & inner chips), `rounded-2xl` (`16px` metric/service/portfolio cards), `rounded-3xl` (`24px` hero poster frame, booking card, modals).
- **Signature Buttons:** `.btn-accent` uses `linear-gradient(135deg, #18E0C0 0%, #22B8F6 100%)` in Dark Mode and `linear-gradient(135deg, #0A8A7D 0%, #0284C7 100%)` in Light Mode with `-2px` hover lift and soft sea-green/blue bloom shadow.

---

## 5. Information Architecture & User Journeys

```mermaid
flowchart TB
  subgraph Public["Public Editorial Experience (/)"]
    Nav["Sticky Navbar (72px)<br/>Logo • Links • 1.25s Theme Sweep • Book CTA<br/>(No Admin / No Currency Switcher)"]
    Hero["Hero Stage (5/7 Split)<br/>4s Rotating Headline + 4 Pills | Animated 3x3 Poster"]
    Marquee["Infinite Capabilities Marquee"]
    Services["#services Grid + Detail Modal + /services/[slug]"]
    Engage["#about 3 Engagement Models + Core Stack"]
    Work["#work Filterable Case Studies + Detail Modal + /work/[slug]"]
    Book["#book Inline Consultation Form -> SW-XXXXXX Receipt"]
    Footer["#contact Office/Social Info + Quiet Admin Link"]
    WA["Floating WhatsApp Button<br/>Official Logo + Free Consultation"]
  end

  subgraph Admin["Executive Admin OS (/admin/*)"]
    Login["/admin/login (Manual Email/Password)"]
    Dash["/admin Executive Overview + Pipeline Chart"]
    Leads["/admin/leads Table/Kanban + /admin/leads/[id] Notes"]
    WorkCMS["/admin/work Drag-and-Drop Cover Uploader + Publish"]
    ServCMS["/admin/services Live Services CMS"]
    SetCMS["/admin/settings Brand, Contact & Widget Toggles"]
    CmdK["Global Cmd+K Command Palette"]
  end

  Nav --> Hero --> Marquee --> Services --> Engage --> Work --> Book --> Footer
  Services -->|"Pre-select Service"| Book
  Engage -->|"Pre-select Model"| Book
  WA -.->|"Instant Chat"| ExternalWA(["WhatsApp (wa.me)"])
  Footer -.->|"Direct URL / Footer"| Login --> Dash
  Dash --- Leads & WorkCMS & ServCMS & SetCMS
  CmdK -.-> Dash & Leads & WorkCMS & ServCMS & SetCMS
```

---

## 6. Public Page Wireframe & Component Specifications

### 6.1 Sticky Glassmorphic Navbar (`src/components/public/Navbar.tsx`)
- **Left:** `logo-name.png` badge + `SOFTWAVE` + luminous sea-green dot + `SOLUTIONS`.
- **Center (Desktop):** `Services`, `Engagement`, `Work`, `Book Call`, `Contact`.
- **Right:**
  - Circular Light/Dark **Theme Toggle** (Sun/Moon icon with `360°` spin + slow **1.25s** radial View Transition color sweep).
  - Primary pill CTA: `Book Appointment ↗` (`.btn-accent`).
  - Mobile menu button (`< 768px`) opening a slide-down drawer.
- **Strict Exclusions:** No Admin button and no USD/BDT currency toggle in the public navbar.

### 6.2 Hero Stage (`src/components/public/SoftwaveHeroStage.tsx`)
Clean 12-column asymmetric showcase (code-typing editor removed so the poster takes visual center stage):
- **Left Column (`lg:col-span-5`):**
  - Availability pulse pill (`Accepting Q1 2027 Projects • Dhaka & Global`) + live pillar counter (`01 / 04 • Web & SaaS`).
  - **Synchronized 4-Second (`4000ms`) Rotating Editorial Headline & Subtext** with gradient accent text (`from-[#18E0C0] to-[#22B8F6]`) and blinking mono cursor (`_`) cycling across 4 pillars:
    1. `01` **Web & SaaS** — *Web & SaaS platforms that scale.*
    2. `02` **AI & Agentic** — *Agentic AI systems that execute.*
    3. `03` **ML & Cloud** — *ML & Deep Learning built for real data.*
    4. `04` **Mobile & Growth** — *Mobile & Digital Growth built to convert.*
  - Dual CTAs: `Book Free Consultation` (`.btn-accent`, `data-cursor="BOOK"`) + `View Our Work` (`.surface-card`, `data-cursor="WORK"`).
  - 2×2 interactive Capability Selector Pills with animated 4-second progress bars (`sw-progress-fill-4s`). Clicking any pill immediately switches the headline and poster spotlight.
- **Right Column (`lg:col-span-7`):**
  - Floating (`.sw-float-a`), mouse-tilting 3D perspective card (`rotateX ±5°`, `rotateY ±6°`) framing the **3×3 Softwave Solutions Capabilities Poster** (`public/images/cover-softwave.png`) inside `.always-dark`:
    - **Row 1:** Mobile Apps • Web Development • Backend & API
    - **Row 2:** Cloud & Deployment • ML & Deep Learning • AI Solutions
    - **Row 3:** Agentic AI • **Digital Marketing** • Maintenance & Bug Fixing
  - **Synchronized 4s Spotlight Rings:** Glowing sea-green pulsing frames highlight the exact 2 icons corresponding to the active capability pillar.
  - **Kinetic Scanline Beam** (`.sw-scanline`) + Bottom translucent HUD overlay showing the active pillar + 4 interactive pill-dot progress controls.
- **Below Hero:** 4-Column Dynamic Metric Bar (`Projects Delivered`, `Core Capabilities`, `Delivery Model`, `Avg. Response <24hrs`) + Infinite Scrolling Capabilities Marquee (`.sw-marquee-bar`).

### 6.3 Core Sections (`src/components/public/HomeInteractive.tsx`)
- **Services (`#services`):** 3-column numbered cards (`01`..`0N`) with `.sw-spotlight` cursor illumination, deliverables/stack chips, click-to-open **Service Detail Modal**, and SEO link to `/services/[slug]`.
- **Engagement Models (`#about`):** 3 B2B engagement cards (`Dedicated Dev Squad`, highlighted `Most Popular` `Fixed-Scope MVP`, `AI & Modernization Sprint`) that smooth-scroll and pre-select the booking form, followed by Core Engineering Stack pills.
- **Case Studies (`#work`):** Dynamic category filter pills (`All`, `Web & SaaS`, `Mobile`, `AI / ML`, `Backend & Cloud`) + 3-column showcase cards displaying uploaded Supabase Storage cover photos (or editorial presets), impact metric pills, stack chips, interactive **Case Study Detail Modal**, and `/work/[slug]` SEO route.
- **Consultation Booking (`#book`):** 5/7 split layout pairing 3 engineering process value props with a structured card form (Name, Company, Email, Phone/WhatsApp, Service, Budget, Date, Meeting Mode, interactive BST Time Slot pills, Brief) transitioning seamlessly into an inline confirmation card with the `SW-XXXXXX` tracking code.
- **Contact Footer (`#contact`):** Oversized closing CTA (`Let's build something remarkable.`), 4 synced contact cards (Office, Email, Phone/WhatsApp, Working Hours), social links, and a discreet Admin Workspace link.

### 6.4 Floating Conversion Widget (`src/components/public/FloatingWidgets.tsx`)
- **Live Chat Removed:** No chat drawer or chat bubble clutters the viewport.
- **WhatsApp "Free Consultation" Button:** Fixed bottom-right (`bottom-5 right-5 z-40`), featuring:
  - Official **WhatsApp green emblem (`#25D366`)** inside a glossy circular badge with a pulsing emerald online indicator.
  - Crisp two-line label: `WhatsApp • Online` + **`Free Consultation`**.
  - Opens `https://wa.me/<digits>?text=Hello%20Softwave%20Solutions!%20I%20would%20like%20to%20book%20a%20free%20consultation.` in a new tab.

---

## 7. Futuristic Background & Motion Choreography

All visual motion is layered in explicit z-index order so foreground typography remains crisp and legible:

| Z-Layer | Component / Class | Visual Behavior |
| :--- | :--- | :--- |
| `z-0` (Fixed Viewport) | `AmbientBackdrop.tsx` | **Futuristic Technology Digital Abstract Background:** 3 slow-drifting aurora orbs (22s–28s) + full-screen 60fps HTML5 `<canvas>` rendering: **(1)** receding 3D perspective cyber-grid horizon with scrolling depth lines, **(2)** procedural 45°/90° digital circuit traces with racing luminous pulses & terminal nodes, **(3)** counter-rotating holographic HUD telemetry rings, **(4)** drifting geometric hexagons, **(5)** interconnected abstract digital mesh nodes, and **(6)** horizontal/vertical fiber-optic light streaks, framed by a subtle readability vignette. |
| `z-0` (Hero Section) | `SoftwaveWaveCanvas.tsx` | **Kinetic Hero Wave Layer:** 4 pointer-reactive sea-green/ocean-blue sine wave ribbons + traveling luminous energy packets along the curves + neural constellation filaments + magnetic cursor tethers + ambient & click sonar ripples. |
| `z-10` | Content & Cards | `[data-sw-reveal]` blur-to-crisp scroll reveals (`0.85s` ease-out), `.sw-spotlight` radial card illumination following the pointer, `.sw-float-a` poster levitation, 4s synchronized spotlight transitions. |
| `z-50` | `Navbar.tsx` | Glassmorphic header + **1.25s radial View Transition theme sweep** expanding from the exact click point of the Sun/Moon toggle (`::view-transition-new(root)` + expanding `.theme-wave-pulse` ring + `.theme-transitioning` CSS fallback). |
| `z-[60]` | `SoftwaveMotion.tsx` | `2px` luminous sea-green scroll progress bar pinned to the top viewport edge. |
| `z-[9996–9999]` | `CustomCursor.tsx` | Desktop-only precision pointer dot, spring-lagged outer ring, soft ambient glow, contextual pill labels (`BOOK`, `WORK`, `EXPLORE`, `VIEW`, `THEME`), and click ripple rings. |

---

## 8. Executive Admin Panel UI/UX (`SOFTWAVE • OS` at `/admin/*`)

Designed as a cohesive dark-first SaaS operating system matching the public brand palette (`#070B12` canvas, `#0E1420` panels, `#18E0C0` / `#22B8F6` accents):

1. **Manual Login Screen (`/admin/login`):** Centered elevated auth card with Softwave logo, clean email & password inputs, inline server diagnostic alerts, and instant hard redirect to `/admin`.
2. **Adaptive Executive Shell (`AdminShell.tsx`):**
   - Sticky `256px` desktop sidebar (`Overview`, `Leads & Calls` with live unread count badge, `Our Work & Pics`, `Services CMS`, `Site Settings`) + mobile slide-in drawer.
   - Top bar featuring contextual page title, quick **`⌘K` Search** trigger, and primary **`+ Add Our Work`** button.
   - **Global `⌘K` / `Ctrl+K` Command Palette:** Instant keyboard jump to any workspace, quick action (`Add New Work`, `View Live Website`), or search filter.
   - **Instant Transition Skeleton (`admin/loading.tsx`):** Smooth dark shimmer placeholders prevent white flash or perceived latency during tab switches.
3. **Executive Overview (`/admin`):** Hero welcome control bar, KPI metric cards (`New Leads`, `Active Pipeline`, `Published Work`), visual **Our Work Showcase** thumbnail grid, **Recent Leads & Bookings** cards displaying client phone/WhatsApp + 1-click **Call Direct (`tel:`)**, **WhatsApp (`wa.me`)**, and **Email (`mailto:`)** pills, and horizontal **Pipeline Stage Breakdown** progress chart.
4. **Our Work & Pics CMS (`/admin/work`):** Visual card gallery with cover photo previews, status badges (`PUBLISHED` / `DRAFT`), optimistic 1-click Publish toggle, **Copy Live Link** action, and a clean Add/Edit modal featuring a **drag-and-drop image uploader** (live preview, 5 MB PNG/JPG/WebP/AVIF validation, progress/error states, plus fallback URL & 6 editorial cover presets).
5. **Leads CRM (`/admin/leads` & `/admin/leads/[id]`):** Server-preloaded Table & Kanban toggle with a **Contact & Quick Actions** column (showing Phone/WhatsApp + 1-click **Call**, **WhatsApp**, and **Email** pills on both Table rows and Kanban cards), instant search across ref code/name/email/phone/company, optimistic `0ms` inline stage dropdown, manual lead form (with Phone/WhatsApp field), CSV export button, and a dedicated Lead Detail view featuring top-right **Call Direct**, **WhatsApp**, and **Send Email** action buttons, dedicated **Phone / WhatsApp**, **Email**, and **Company / Startup** cards, interactive stage progression pills, and an **Internal Notes Composer**.
6. **Services & Settings CMS (`/admin/services`, `/admin/settings`):** Structured dark card editors for capabilities, pricing, global contact info, and WhatsApp Free Consultation configuration.

---

## 9. Accessibility & Motion Safety Standards
- **`prefers-reduced-motion: reduce`:** Automatically halts `requestAnimationFrame` loops in both `AmbientBackdrop.tsx` and `SoftwaveWaveCanvas.tsx`, stops the 4s hero auto-cycle (preserving manual clicks), disables CSS float/orb/marquee/scanline animations, renders `[data-sw-reveal]` elements immediately visible, and disables the custom cursor.
- **Hidden Tab Power Saving:** `AmbientBackdrop.tsx` pauses canvas rendering via `document.visibilitychange` whenever the browser tab is backgrounded.
- **Touch & Mobile Ergonomics:** `CustomCursor.tsx` only activates on `(hover: hover) and (pointer: fine)` pointers; interactive buttons maintain comfortable tap targets (`>= 36px–44px`); modals support `Escape` key dismissal and backdrop click-to-close.
- **Contrast Compliance:** Dark and Light palettes maintain WCAG AA/AAA text contrast on both canvas and card surfaces, with `.always-dark` isolating dark visual artwork from light-mode overrides.
