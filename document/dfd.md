# Data Flow Diagram (DFD) Specification — v2.0
## Softwave Solution — Next.js + Supabase (PostgreSQL, Auth, Realtime)

| Field | Details |
| :--- | :--- |
| **Version** | 2.0 (Live Supabase Architecture — supersedes v1.1 MongoDB/Socket.IO draft) |
| **Supabase Project** | `softwave-solution` (`muximrqhwuahkpxootrf`, Postgres 17 + RLS + Realtime) |
| **Related Docs** | [idea.md](./idea.md) · [prd.md](./prd.md) · [architecture.md](./architecture.md) · [database.md](./database.md) · [api-spec.md](./api-spec.md) |

---

## 1. Context Diagram (Level 0)

```mermaid
flowchart LR
    E1["E1: Public Visitor / Prospect"]
    E2["E2: Internal Admin (OWNER / ADMIN / EDITOR)"]
    E3["E3: Resend Email Service"]
    E4["E4: Cloudflare Turnstile"]
    E5["E5: Cal.com (Optional)"]

    P0(("0.0<br/>Softwave Solution<br/>Next.js + Supabase"))

    E1 -- "F01: Page & Modal Requests<br/>F03: #book Intake Submission<br/>F05: Live Chat Session & Messages" --> P0
    P0 -- "F02: Obsidian/Lime Public Pages & SEO<br/>F04: SW-XXXXXX Confirmation<br/>F06: Realtime Admin Chat Replies" --> E1

    E2 -- "F07: Manual Email + Password Login<br/>F09: CRM, Chat Reply & Convert Requests" --> P0
    P0 -- "F08: Supabase Auth Session Cookie<br/>F10: KPIs, Leads, CSV & Realtime Chat Feed" --> E2

    P0 -- "F11: Transactional Receipt & Admin Alerts" --> E3
    E3 -- "F12: Email Delivery Result" --> P0

    P0 -- "F13: Turnstile Verify Request" --> E4
    E4 -- "F14: Bot Pass / Fail" --> P0

    E5 -- "F15: Optional Booking Webhook" --> P0
    P0 -- "F16: Webhook ACK" --> E5
```

---

## 2. Level 1 DFD

```mermaid
flowchart LR
    E1["E1: Public Visitor"]
    E2["E2: Internal Admin"]
    E3["E3: Resend"]
    E4["E4: Turnstile"]
    E5["E5: Cal.com"]

    P1("P1: Public Editorial Delivery & SEO (ISR)")
    P2("P2: Consultation Intake & Anti-Abuse (/api/intake)")
    P3("P3: Manual Admin Auth & RLS Gate (Supabase Auth)")
    P4("P4: Leads CRM, CMS & CSV Export (/admin)")
    P5("P5: Supabase Realtime Live Chat Engine")

    D1[("D1: auth.users & admin_users")]
    D2[("D2: site_settings")]
    D3[("D3: services")]
    D4[("D4: case_studies")]
    D5[("D5: leads, meetings & lead_activities")]
    D6[("D6: chat_conversations & chat_messages")]
    D7[("D7: Upstash Redis Rate Limits")]
    D8[("D8: Vercel ISR Cache")]

    E1 -- "F01" --> P1
    P1 -- "F02" --> E1
    D2 -- "R" --> P1
    D3 -- "R" --> P1
    D4 -- "R" --> P1
    P1 <-- "R/W" --> D8

    E1 -- "F03" --> P2
    P2 -- "F04" --> E1
    P2 -- "F13" --> E4
    E4 -- "F14" --> P2
    P2 -- "F11" --> E3
    E3 -- "F12" --> P2
    E5 -- "F15" --> P2
    P2 -- "F16" --> E5
    D2 -- "R (FX Rate)" --> P2
    P2 <-- "R/W" --> D7
    P2 -- "W (RLS Insert)" --> D5

    E2 -- "F07" --> P3
    P3 -- "F08" --> E2
    E2 -- "F09" --> P3
    P3 <-- "R/W" --> D1
    P3 -- "F17: Verified Admin Session" --> P4
    P3 -- "F18: Verified Admin Session" --> P5

    P4 -- "F10" --> E2
    P4 <-- "R/W (RLS)" --> D2
    P4 <-- "R/W (RLS)" --> D3
    P4 <-- "R/W (RLS)" --> D4
    P4 <-- "R/W (RLS)" --> D5
    P4 -- "Invalidate Tags" --> D8

    E1 -- "F05" --> P5
    P5 -- "F06" --> E1
    P5 -- "F10 (Realtime Feed)" --> E2
    P5 <-- "R/W" --> D7
    P5 <-- "R/W (RLS + Realtime)" --> D6
    P5 -- "W (Convert to Lead)" --> D5
```

---

## 3. Level 2 DFD — `P5` (Supabase Realtime Live Chat & Lead Conversion)

```mermaid
flowchart LR
    E1["E1: Public Visitor"]
    E2["E2: Internal Admin"]
    E4["E4: Turnstile"]
    P3["P3: Supabase Auth Gate"]

    P51("P5.1: Chat Session Gate (/api/chat/sessions)")
    P52("P5.2: Realtime Relay (Broadcast + Postgres Changes)")
    P53("P5.3: Admin Reply & 1-Click Convert to Lead")

    D5[("D5: leads & lead_activities")]
    D6[("D6: chat_conversations & chat_messages")]
    D7[("D7: Upstash Redis")]

    E1 -- "F05a: Start Chat + Turnstile" --> P51
    P51 -- "F13" --> E4
    E4 -- "F14" --> P51
    P51 <-- "R/W (5/hr/IP)" --> D7
    P51 -- "W (OPEN conv + init msg)" --> D6
    P51 -- "F06a: conversationId" --> E1

    E1 -- "F05b: Visitor Msg Insert (RLS anon)" --> P52
    P52 <-- "W + postgres_changes" --> D6
    P52 -- "F10a: Live Inbox Push" --> E2
    P52 -- "F06b: Broadcast chat:{id}" --> E1

    P3 -- "F18: Verified OWNER/ADMIN" --> P53
    P53 -- "W (Admin Reply)" --> D6
    P53 -- "Broadcast message:new" --> P52
    P53 -- "W (LIVE_CHAT lead + NOTE)" --> D5
    P53 -- "F10b: Reply / LeadDetail" --> E2
```

---

## 4. Data Dictionary & Store Summary

| Store | Backing System | Access Control |
| :--- | :--- | :--- |
| **D1** | Supabase `auth.users` + `public.admin_users` | Manual email/password login; `private.has_admin_role()` enforces active role |
| **D2** | Supabase `public.site_settings` (`id = 'global'`) | Public `SELECT`; `OWNER`/`ADMIN` `UPDATE` |
| **D3** | Supabase `public.services` | Consolidated `SELECT` (published for anon, all for admins); admin CRUD |
| **D4** | Supabase `public.case_studies` | Consolidated `SELECT` (`PUBLISHED` for anon, all for admins); admin CRUD |
| **D5** | Supabase `public.leads`, `meetings`, `lead_activities` | `anon` insert-only on `leads` (`source='WEBSITE'`); zero `anon` read; `OWNER`/`ADMIN` full CRM |
| **D6** | Supabase `public.chat_conversations`, `chat_messages` | `anon` insert-only; Realtime publication enabled; `OWNER`/`ADMIN` read/reply/convert |
| **D7** | Upstash Redis | Sliding-window IP & user rate limits |
| **D8** | Vercel ISR Cache | Tag-keyed public cache (`site-settings`, `services`, `case-studies`) |

---

## 5. Validation Summary
- **Level 0 ↔ Level 1 External Flow Balance:** All external entities (`E1`–`E5`) and boundary flows (`F01`–`F16`) balance 1:1.
- **Zero Entity-to-Entity / Store-to-Store Violations:** Every data store write is mediated by a numbered process and protected by PostgreSQL Row-Level Security (`public` schema RLS verified via Supabase `get_advisors`).
- **Admin Gate Integrity:** Every admin read/write enters through `P3` (`src/middleware.ts` + `requireAdminPage()` / `requireAdminApi()`) backed by Supabase Auth cookies and RLS.
