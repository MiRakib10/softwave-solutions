# Data Flow Diagrams (DFD) — v2.3
## Softwave Solutions — Supabase PostgreSQL 17, Storage & Conversion Architecture

| Field | Details |
| :--- | :--- |
| **Version** | 2.3 (Live Production Architecture — Vercel `sin1` + Supabase `ap-southeast-1`) |
| **Coverage** | Context Diagram, Level 1 DFD, Level 2 DFD (Admin Work & Photo Upload), Data Store Table, Data Flow Table |
| **Related Docs** | [design.md](./design.md) • [prd.md](./prd.md) • [architecture.md](./architecture.md) • [database.md](./database.md) • [api-spec.md](./api-spec.md) |

---

## 1. Context Diagram (Level 0)

```mermaid
flowchart LR
  Visitor(["Public Visitor"])
  Admin(["Admin User<br/>OWNER / ADMIN / EDITOR"])
  System[["Softwave Solutions Platform<br/>Next.js 15 (Vercel sin1)<br/>+ Supabase (ap-southeast-1)"]]
  WhatsApp(["WhatsApp (wa.me)<br/>Free Consultation"])
  Email(["Resend Email API"])
  Turnstile(["Cloudflare Turnstile"])

  Visitor -->|"Browse, Booking (#book)"| System
  System -->|"Pages, Modals, CDN Photos, SW-XXXXXX Confirmation"| Visitor
  Visitor -.->|"Floating Official WhatsApp CTA"| WhatsApp
  Admin -->|"Manual Login, Upload Cover Pics, CMS Edits, CRM Notes"| System
  System -->|"Executive Dashboard, Leads CRM, CSV Export"| Admin
  System -->|"Bot Verification"| Turnstile
  System -->|"Receipts & Alerts"| Email
```

---

## 2. Level 1 Data Flow Diagram

```mermaid
flowchart TB
  Visitor(["Public Visitor"])
  Admin(["Admin User"])
  WhatsApp(["WhatsApp Free Consultation"])

  P1(("1.0<br/>Public Site &<br/>ISR Delivery"))
  P2(("2.0<br/>Booking & Lead<br/>Intake"))
  P3(("3.0<br/>Server-Side<br/>Admin Auth"))
  P4(("4.0<br/>Leads CRM &<br/>Notes Engine"))
  P5(("5.0<br/>Work, Pics &<br/>Services CMS"))

  D1[("D1: site_settings")]
  D2[("D2: services")]
  D3[("D3: case_studies")]
  D4[("D4: leads")]
  D5[("D5: meetings")]
  D6[("D6: lead_activities")]
  D7[("D7: auth.users &<br/>admin_users")]
  D8[("D8: Storage<br/>portfolio-media")]

  Visitor -->|"GET /, /work, /services"| P1
  D1 & D2 & D3 & D8 -->|"Published content, WA template & CDN cover photos"| P1
  P1 -->|"Rendered pages + Futuristic UI + Modals"| Visitor
  Visitor -.->|"Click Free Consultation (wa.me)"| WhatsApp

  Visitor -->|"POST /api/intake"| P2
  P2 -->|"Insert SW-XXXXXX lead"| D4
  P2 -->|"Log CREATED activity"| D6

  Admin -->|"POST /api/admin/login"| P3
  P3 <-->|"signInWithPassword + active role check"| D7

  Admin -->|"Stage pills, Notes, CSV Export"| P4
  P4 <--> D4 & D5 & D6

  Admin -->|"Upload Pic + Add/Edit/Delete Work, Services, Settings"| P5
  P5 <-->|"5 MB image upload & orphan cleanup"| D8
  P5 <--> D1 & D2 & D3
```

---

## 3. Level 2 DFD — Admin Work CMS & Cover Picture Upload (Process 5.0)

```mermaid
flowchart LR
  Admin(["Admin<br/>OWNER / ADMIN / EDITOR"])
  P51(("5.1<br/>CSRF + RBAC<br/>& MIME Guard"))
  P52(("5.2<br/>Upload to<br/>Supabase Storage"))
  P53(("5.3<br/>Upsert Case Study<br/>& Clean Old Pic"))
  P54(("5.4<br/>ISR Tag & Path<br/>Revalidation"))

  D8[("D8: Storage<br/>portfolio-media")]
  D3[("D3: case_studies")]
  Cache[("Next.js ISR Cache<br/>/, /work, /work/[slug]")]

  Admin -->|"1. Drag/Drop PNG/JPG/WebP/AVIF (<=5MB)"| P51
  P51 -->|"2. Validated Buffer"| P52
  P52 -->|"3. RLS-authorized INSERT"| D8
  D8 -->|"4. Public CDN URL + objectKey"| Admin
  Admin -->|"5. POST/PATCH /api/admin/work"| P53
  P53 -->|"6. Write case_studies row"| D3
  P53 -->|"7. Delete replaced/deleted objectKey"| D8
  P53 -->|"8. Trigger revalidation"| P54
  P54 -->|"9. Purge stale pages"| Cache
```

---

## 4. Data Store Table

| Store ID | Backend Resource | Owner Process(es) | Access Control |
| :--- | :--- | :--- | :--- |
| **D1** | `public.site_settings` | P1, P5 | Public `SELECT`; `OWNER`/`ADMIN` `UPDATE` |
| **D2** | `public.services` | P1, P5 | Public `SELECT` published; Admin full CRUD |
| **D3** | `public.case_studies` | P1, P5 | Public `SELECT` published; Admin full CRUD |
| **D4** | `public.leads` | P2, P4 | Anon `INSERT` (with consent); `OWNER`/`ADMIN` full CRM |
| **D5** | `public.meetings` | P2, P4 | `OWNER`/`ADMIN` only; partial unique `CONFIRMED` start |
| **D6** | `public.lead_activities` | P2, P4 | `OWNER`/`ADMIN` audit & notes timeline |
| **D7** | `auth.users` + `public.admin_users` | P3 | Server-side `POST /api/admin/login` + `private.has_admin_role` |
| **D8** | `storage.objects` (`portfolio-media`) | P1, P5 | Public CDN `SELECT`; `OWNER`/`ADMIN`/`EDITOR` write/delete |

---

## 5. Key Data Flows Summary

| Flow | Source → Destination | Protocol / Payload |
| :--- | :--- | :--- |
| **F-01** | Browser → `POST /api/admin/login` → Supabase Auth & `admin_users` | HTTPS JSON `{ email, password }` → `Set-Cookie: sb-*-auth-token` |
| **F-02** | Admin Work Modal → `POST /api/admin/uploads/work-image` → `portfolio-media` | `multipart/form-data` (<= 5 MB) → `{ url, objectKey }` |
| **F-03** | Admin Work Modal → `POST/PATCH/DELETE /api/admin/work` → `case_studies` + `portfolio-media` | HTTPS JSON → row write + orphan Storage removal + ISR purge |
| **F-04** | Visitor `#book` → `POST /api/intake` → `leads` & `lead_activities` | HTTPS JSON (Zod `.strict()`, normalized phone, same-origin CSRF, graceful Turnstile) → `201 { referenceCode, confirmationUrl }` |
| **F-05** | Admin Lead Detail → `POST /api/admin/leads/[id]/notes` → `lead_activities` | HTTPS JSON `{ body }` → `201 { id, type: "NOTE", body }` |
| **F-06** | Visitor → Floating WhatsApp Button → `wa.me` | HTTPS deep link pre-filled with `site_settings.whatsapp_template` |
| **F-07** | Admin CRM (`/admin`, `/admin/leads`, `/admin/leads/[id]`) → Client Outreach | Direct 1-click `tel:<phone>`, `https://wa.me/<digits>` (pre-filled), and `mailto:<email>` (pre-filled with `SW-XXXXXX`) |
