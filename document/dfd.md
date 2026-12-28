# Data Flow Diagrams (DFD) — v2.1
## Softwave Solutions — Supabase PostgreSQL 17, Storage & Realtime Architecture

| Field | Details |
| :--- | :--- |
| **Version** | 2.1 (Live Production Architecture — Vercel `sin1` + Supabase `ap-southeast-1`) |
| **Coverage** | Context Diagram, Level 1 DFD, Level 2 DFD (Admin Work & Photo Upload + Booking + Realtime Chat), Data Store Table, Data Flow Table |

---

## 1. Context Diagram (Level 0)

```mermaid
flowchart LR
  Visitor(["Public Visitor"])
  Admin(["Admin User<br/>OWNER / ADMIN / EDITOR"])
  System[["Softwave Solutions Platform<br/>Next.js 15 (Vercel sin1)<br/>+ Supabase (ap-southeast-1)"]]
  Email(["Resend Email API"])
  Turnstile(["Cloudflare Turnstile"])

  Visitor -->|"Browse, Booking (#book), Live Chat"| System
  System -->|"Pages, Modals, CDN Photos, Confirmation, Chat Replies"| Visitor
  Admin -->|"Manual Login, Upload Cover Pics, CMS Edits, CRM Notes, Chat Replies"| System
  System -->|"Executive Dashboard, Leads, Realtime Inbox, CSV Export"| Admin
  System -->|"Bot Verification"| Turnstile
  System -->|"Receipts & Alerts"| Email
```

---

## 2. Level 1 Data Flow Diagram

```mermaid
flowchart TB
  Visitor(["Public Visitor"])
  Admin(["Admin User"])

  P1(("1.0<br/>Public Site &<br/>ISR Delivery"))
  P2(("2.0<br/>Booking & Lead<br/>Intake"))
  P3(("3.0<br/>Realtime<br/>Live Chat"))
  P4(("4.0<br/>Server-Side<br/>Admin Auth"))
  P5(("5.0<br/>Leads CRM &<br/>Notes Engine"))
  P6(("6.0<br/>Work, Pics &<br/>Services CMS"))

  D1[("D1: site_settings")]
  D2[("D2: services")]
  D3[("D3: case_studies")]
  D4[("D4: leads")]
  D5[("D5: meetings")]
  D6[("D6: lead_activities")]
  D7[("D7: chat_conversations")]
  D8[("D8: chat_messages")]
  D9[("D9: auth.users &<br/>admin_users")]
  D10[("D10: Storage<br/>portfolio-media")]

  Visitor -->|"GET /, /work, /services"| P1
  D1 & D2 & D3 & D10 -->|"Published content & CDN cover photos"| P1
  P1 -->|"Rendered pages + Modals"| Visitor

  Visitor -->|"POST /api/intake"| P2
  P2 -->|"Insert SW-XXXXXX lead"| D4
  P2 -->|"Log CREATED activity"| D6

  Visitor <-->|"POST /api/chat/* + WSS Broadcast"| P3
  Admin <-->|"WSS postgres_changes + Replies"| P3
  P3 <--> D7 & D8
  P3 -->|"1-Click Convert to Lead"| D4

  Admin -->|"POST /api/admin/login"| P4
  P4 <-->|"signInWithPassword + active role check"| D9

  Admin -->|"Stage pills, Notes, CSV Export"| P5
  P5 <--> D4 & D5 & D6

  Admin -->|"Upload Pic + Add/Edit/Delete Work, Services, Settings"| P6
  P6 <-->|"5 MB image upload & orphan cleanup"| D10
  P6 <--> D1 & D2 & D3
```

---

## 3. Level 2 DFD — Admin Work CMS & Cover Picture Upload (Process 6.0)

```mermaid
flowchart LR
  Admin(["Admin<br/>OWNER / ADMIN / EDITOR"])
  P61(("6.1<br/>CSRF + RBAC<br/>& MIME Guard"))
  P62(("6.2<br/>Upload to<br/>Supabase Storage"))
  P63(("6.3<br/>Upsert Case Study<br/>& Clean Old Pic"))
  P64(("6.4<br/>ISR Tag & Path<br/>Revalidation"))

  D10[("D10: Storage<br/>portfolio-media")]
  D3[("D3: case_studies")]
  Cache[("Next.js ISR Cache<br/>/, /work, /work/[slug]")]

  Admin -->|"1. Drag/Drop PNG/JPG/WebP/AVIF (<=5MB)"| P61
  P61 -->|"2. Validated Buffer"| P62
  P62 -->|"3. RLS-authorized INSERT"| D10
  D10 -->|"4. Public CDN URL + objectKey"| Admin
  Admin -->|"5. POST/PATCH /api/admin/work"| P63
  P63 -->|"6. Write case_studies row"| D3
  P63 -->|"7. Delete replaced/deleted objectKey"| D10
  P63 -->|"8. Trigger revalidation"| P64
  P64 -->|"9. Purge stale pages"| Cache
```

---

## 4. Data Store Table

| Store ID | Backend Resource | Owner Process(es) | Access Control |
| :--- | :--- | :--- | :--- |
| **D1** | `public.site_settings` | P1, P6 | Public `SELECT`; `OWNER`/`ADMIN` `UPDATE` |
| **D2** | `public.services` | P1, P6 | Public `SELECT` published; Admin full CRUD |
| **D3** | `public.case_studies` | P1, P6 | Public `SELECT` published; Admin full CRUD |
| **D4** | `public.leads` | P2, P3, P5 | Anon `INSERT` (with consent); `OWNER`/`ADMIN` full CRM |
| **D5** | `public.meetings` | P2, P5 | `OWNER`/`ADMIN` only; partial unique `CONFIRMED` start |
| **D6** | `public.lead_activities` | P2, P5 | `OWNER`/`ADMIN` audit & notes timeline |
| **D7** | `public.chat_conversations` | P3 | Scoped visitor session; `OWNER`/`ADMIN` Realtime |
| **D8** | `public.chat_messages` | P3 | Scoped visitor session; `OWNER`/`ADMIN` Realtime |
| **D9** | `auth.users` + `public.admin_users` | P4 | Server-side `POST /api/admin/login` + `private.has_admin_role` |
| **D10** | `storage.objects` (`portfolio-media`) | P1, P6 | Public CDN `SELECT`; `OWNER`/`ADMIN`/`EDITOR` write/delete |

---

## 5. Key Data Flows Summary

| Flow | Source → Destination | Protocol / Payload |
| :--- | :--- | :--- |
| **F-01** | Browser → `POST /api/admin/login` → Supabase Auth & `admin_users` | HTTPS JSON `{ email, password }` → `Set-Cookie: sb-*-auth-token` |
| **F-02** | Admin Work Modal → `POST /api/admin/uploads/work-image` → `portfolio-media` | `multipart/form-data` (<= 5 MB) → `{ url, objectKey }` |
| **F-03** | Admin Work Modal → `POST/PATCH/DELETE /api/admin/work` → `case_studies` + `portfolio-media` | HTTPS JSON → row write + orphan Storage removal + ISR purge |
| **F-04** | Visitor `#book` → `POST /api/intake` → `leads` & `lead_activities` | HTTPS JSON (Zod `.strict()`) → `201 { referenceCode }` |
| **F-05** | Admin Lead Detail → `POST /api/admin/leads/[id]/notes` → `lead_activities` | HTTPS JSON `{ body }` → `201 { id, type: "NOTE", body }` |
| **F-06** | Visitor ↔ Supabase Realtime ↔ `/admin/chat` | WSS `chat:<id>` Broadcast + `postgres_changes` |
