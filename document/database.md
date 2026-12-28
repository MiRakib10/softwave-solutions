# Database Design — Supabase PostgreSQL 17 (v2.0)
## Softwave Solution — Agency Growth Platform, Lead CRM & Realtime Chat

| Field | Details |
| :--- | :--- |
| **Version** | 2.0 (Live Supabase Baseline — supersedes v1.1 MongoDB/Mongoose draft) |
| **Supabase Project** | `softwave-solution` (`muximrqhwuahkpxootrf`, `ap-southeast-1`, Postgres 17) |
| **Applied Migrations** | `init_softwave_schema`, `consolidate_select_rls_policies` |
| **Security Posture** | RLS enabled on **100% of `public` tables**; non-exposed `private.has_admin_role(text[])` helper; **0 RLS/performance warnings** in `get_advisors` |

---

## 1. Table List (`public` Schema)

| Table | Primary Key | Purpose | Realtime Enabled |
| :--- | :--- | :--- | :---: |
| `admin_users` | `uuid` (`FK → auth.users.id`) | Manual admin profiles & RBAC roles (`OWNER`, `ADMIN`, `EDITOR`) | No |
| `site_settings` | `text` (`'global'` singleton) | Company copy, availability badge, FX rate, contact details, widget toggles | No |
| `services` | `uuid` | Dynamic service capabilities, deliverables, stack, USD/BDT starting prices | No |
| `case_studies` | `uuid` | Portfolio case studies, editorial cover presets, SEO metadata, Markdown content | No |
| `leads` | `uuid` | Prospects from website `#book`, live chat conversion, manual entry, or Cal.com | No |
| `meetings` | `uuid` | Scheduled discovery calls (1:N with `leads`) with partial unique confirmed slot | No |
| `lead_activities` | `uuid` | Append-only audit trail (`NOTE`, `STAGE_CHANGE`, `CALL_*`, `EMAIL_*`) | No |
| `chat_conversations` | `uuid` | Visitor ↔ Admin live chat threads (linkable to `leads.id`) | **Yes** |
| `chat_messages` | `uuid` | Individual plain-text chat messages (`VISITOR`, `ADMIN`, `SYSTEM`) | **Yes** |

---

## 2. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    AUTH_USERS ||--|| ADMIN_USERS : "id"
    ADMIN_USERS ||--o{ LEADS : "assigned_to"
    ADMIN_USERS ||--o{ LEAD_ACTIVITIES : "author_id"
    ADMIN_USERS ||--o{ CHAT_CONVERSATIONS : "assigned_to"
    ADMIN_USERS ||--o{ CHAT_MESSAGES : "sender_id"
    SERVICES ||--o{ CASE_STUDIES : "service_id"
    SERVICES ||--o{ LEADS : "service_id"
    LEADS ||--o{ MEETINGS : "lead_id"
    LEADS ||--o{ LEAD_ACTIVITIES : "lead_id"
    LEADS ||--o{ CHAT_CONVERSATIONS : "lead_id"
    CHAT_CONVERSATIONS ||--o{ CHAT_MESSAGES : "conversation_id"

    ADMIN_USERS {
        uuid id PK
        text email UK
        text name
        text role "OWNER|ADMIN|EDITOR"
        boolean is_active
        timestamptz last_login_at
    }
    SITE_SETTINGS {
        text id PK "global"
        text company_name
        text availability_badge
        numeric bdt_per_usd_rate
        boolean show_whatsapp_widget
        boolean show_live_chat_widget
        jsonb social_links
    }
    SERVICES {
        uuid id PK
        text slug UK
        text title
        integer starting_price_usd
        integer starting_price_bdt
        integer sort_order
        boolean is_published
        timestamptz archived_at
    }
    CASE_STUDIES {
        uuid id PK
        text slug UK
        uuid service_id FK
        text category
        text status "DRAFT|PUBLISHED|ARCHIVED"
        text headline_metric
        text cover_preset
        timestamptz published_at
    }
    LEADS {
        uuid id PK
        text reference_code UK "SW-XXXXXX"
        text source "WEBSITE|CAL_DIRECT|MANUAL|LIVE_CHAT"
        boolean needs_review
        uuid service_id FK
        text name
        text email
        text stage
        text currency
        integer budget_min_usd
        integer budget_max_usd
        text utm_source
        timestamptz consent_at
    }
    MEETINGS {
        uuid id PK
        uuid lead_id FK
        text status "CONFIRMED|RESCHEDULED|CANCELLED|COMPLETED|NO_SHOW|CONFLICT"
        timestamptz starts_at
        timestamptz ends_at
        text external_booking_id UK
        text meeting_url
    }
    LEAD_ACTIVITIES {
        uuid id PK
        uuid lead_id FK
        uuid author_id FK
        text type
        text body
        timestamptz created_at
    }
    CHAT_CONVERSATIONS {
        uuid id PK
        text visitor_name
        text visitor_email
        text status "OPEN|CLOSED"
        uuid lead_id FK
        timestamptz last_message_at
        integer unread_admin_count
    }
    CHAT_MESSAGES {
        uuid id PK
        uuid conversation_id FK
        text sender_type "VISITOR|ADMIN|SYSTEM"
        uuid sender_id FK
        text body
        timestamptz created_at
    }
```

---

## 3. Indexes & Integrity Constraints

| Table | Index / Constraint | Purpose |
| :--- | :--- | :--- |
| `services` | `idx_services_public_list (sort_order ASC) WHERE is_published = true AND archived_at IS NULL` | Fast ordered public services query |
| `case_studies` | `idx_case_studies_status_cat (status, category, published_at DESC)` | Portfolio listing & category filtering |
| `case_studies` | `idx_case_studies_service_id (service_id)` | Related work on `/services/[slug]` |
| `leads` | `UNIQUE (reference_code)` + `CHECK (reference_code ~ '^SW-[2-9A-HJ-KM-NP-Z]{6}$')` | Unambiguous 6-char Base32 tracking codes |
| `leads` | `idx_leads_stage_created (stage, created_at DESC)`, `idx_leads_email_created`, `idx_leads_service_id`, `idx_leads_assigned_to`, `idx_leads_needs_review` | CRM filtering, search & dashboard metrics |
| `meetings` | **`idx_meetings_unique_confirmed_start UNIQUE (starts_at) WHERE status = 'CONFIRMED'`** | Zero DB-level slot double-booking while freeing cancelled slots |
| `meetings` | `idx_meetings_lead_starts`, `idx_meetings_status_window (status, starts_at, ends_at)` | Lead history & overlap window queries |
| `lead_activities` | `idx_lead_activities_lead_created (lead_id, created_at DESC)` | Fast chronological activity timeline |
| `chat_conversations` | `idx_chat_conversations_inbox (status, last_message_at DESC)`, `idx_chat_conversations_lead_id` | Live admin chat inbox ordering |
| `chat_messages` | `idx_chat_messages_conv_created (conversation_id, created_at ASC)` | Ordered chat message thread |

---

## 4. Row-Level Security (RLS) Matrix

Every table uses `private.has_admin_role(text[])` (defined in a non-exposed `private` schema with `SET search_path = ''` and `(SELECT auth.uid())`) and explicit `TO anon` / `TO authenticated` clauses (never deprecated `auth.role()` or editable `user_metadata`):

| Table | `anon` | `authenticated` (Admin Roles) |
| :--- | :--- | :--- |
| `site_settings` | `SELECT` only | `SELECT` all; `UPDATE` (`OWNER`, `ADMIN`) |
| `services` | `SELECT` published & non-archived | `SELECT` (consolidated single policy); `INSERT/UPDATE/DELETE` (`OWNER`, `ADMIN`, `EDITOR`) |
| `case_studies` | `SELECT` where `status = 'PUBLISHED'` | `SELECT` (consolidated single policy); `INSERT/UPDATE/DELETE` (`OWNER`, `ADMIN`, `EDITOR`) |
| `leads` | **`INSERT` only** (`source='WEBSITE'`, `stage='NEW'`, `needs_review=false`) — **zero `SELECT`** | `SELECT/INSERT/UPDATE` (`OWNER`, `ADMIN`) |
| `meetings` | None | `SELECT/INSERT/UPDATE` (`OWNER`, `ADMIN`) |
| `lead_activities` | None | `SELECT/INSERT` (`OWNER`, `ADMIN`); `UPDATE` (`OWNER`) |
| `chat_conversations` | **`INSERT` only** (`status='OPEN'`, `lead_id IS NULL`) — **zero `SELECT`** | `SELECT/UPDATE` (`OWNER`, `ADMIN`) |
| `chat_messages` | **`INSERT` only** (`sender_type='VISITOR'`, `sender_id IS NULL`) — **zero `SELECT`** | `SELECT/INSERT` (`OWNER`, `ADMIN`) |
| `admin_users` | None | `SELECT` own row or `OWNER`; `INSERT/UPDATE` (`OWNER`) |

---

## 5. Seeded Production Baseline (`softwave-solution`)
- `site_settings`: 1 singleton row (`global`)
- `services`: 4 published capabilities (`web-saas-development`, `mobile-app-engineering`, `ai-ml-solutions`, `backend-cloud-architecture`)
- `case_studies`: 3 published projects (`freshlens-produce-ai`, `bdcommerce-multivendor-saas`, `pulsefleet-realtime-telemetry`)
- `admin_users` + `auth.users`: Initial manual `OWNER` account (`admin@softwavesolution.com`, email confirmed)
