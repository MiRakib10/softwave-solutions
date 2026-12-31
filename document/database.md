# Database & Storage Design — v2.3
## Softwave Solutions — Supabase PostgreSQL 17 + RLS + Storage

| Field | Details |
| :--- | :--- |
| **Version** | 2.3 (Live Schema on Supabase `softwave-solution` / `muximrqhwuahkpxootrf`, `ap-southeast-1`) |
| **Applied Migrations** | 1. `init_softwave_schema` <br/> 2. `consolidate_select_rls_policies` <br/> 3. `create_portfolio_media_bucket` |
| **Security Posture** | RLS enabled on all 9 `public` tables + `storage.objects`; 0 table/RLS errors and 0 performance warnings from Supabase Advisors. |
| **Related Docs** | [design.md](./design.md) • [prd.md](./prd.md) • [architecture.md](./architecture.md) • [api-spec.md](./api-spec.md) • [dfd.md](./dfd.md) |

---

## 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
  ADMIN_USERS ||--o{ LEAD_ACTIVITIES : authors
  SERVICES ||--o{ CASE_STUDIES : showcases
  SERVICES ||--o{ LEADS : requested_for
  LEADS ||--o{ MEETINGS : schedules
  LEADS ||--o{ LEAD_ACTIVITIES : logs
  LEADS ||--o| CHAT_CONVERSATIONS : legacy_optional
  CHAT_CONVERSATIONS ||--o{ CHAT_MESSAGES : contains
  PORTFOLIO_MEDIA_BUCKET ||--o{ CASE_STUDIES : stores_cover_photo
```

---

## 2. Non-Exposed RLS Helper (`private` Schema)
```sql
CREATE SCHEMA IF NOT EXISTS private;

CREATE OR REPLACE FUNCTION private.has_admin_role(allowed_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.id = (SELECT auth.uid())
      AND au.is_active = true
      AND au.role = ANY(allowed_roles)
  );
$$;
```

---

## 3. PostgreSQL Tables (`public` Schema — 9 Tables)

1. **`public.admin_users`** — Maps Supabase `auth.users(id)` (`ON DELETE CASCADE`) to `email`, `name`, `role` (`OWNER` | `ADMIN` | `EDITOR`), `is_active`.
2. **`public.site_settings`** — Singleton row (`id = 'global'`) storing:
   - `company_name` (`'Softwave Solutions'`)
   - `availability_badge`, `working_hours_label`, `calcom_event_slug`, `bdt_per_usd_rate`, `fx_updated_at`
   - `email`, `phone`, `whatsapp_number`, `whatsapp_template` (`'Hello Softwave Solutions! I would like to book a free consultation.'`)
   - `show_whatsapp_widget` (`true`), `show_live_chat_widget` (`false` — Live Chat retired in v2.2 in favor of WhatsApp Free Consultation)
   - `chat_offline_message`, `social_links`, `admin_alert_emails`.
3. **`public.services`** — Published engineering capabilities (`id`, `slug` UNIQUE, `title`, `short_desc`, `full_desc`, `deliverables text[]`, `stack text[]`, `starting_price_usd`, `starting_price_bdt`, `min_weeks`, `max_weeks`, `sort_order`, `is_published`, `archived_at`).
4. **`public.case_studies`** — Portfolio items (`id`, `slug` UNIQUE, `service_id`, `title`, `client_name`, `category` (`WEB_SAAS` | `MOBILE` | `AI_ML` | `BACKEND_CLOUD`), `year`, `headline_metric`, `summary`, `challenge`, `solution`, `impact`, `stack text[]`, `cover_image_url`, `cover_object_key`, `cover_preset`, `seo_title`, `seo_description`, `status` (`DRAFT` | `PUBLISHED` | `ARCHIVED`), `published_at`).
5. **`public.leads`** — Consultation bookings & CRM leads (`id`, `reference_code` UNIQUE `SW-XXXXXX`, `source` (`WEBSITE` | `CAL_DIRECT` | `MANUAL` | `LIVE_CHAT`), `needs_review`, `name`, `email`, `company`, `phone` (normalized international / BD `+8801XXXXXXXXX` for direct Call & WhatsApp actions), `service_id`, `engagement_model`, `currency`, `budget_min_original`, `budget_max_original`, `budget_min_usd`, `budget_max_usd`, `fx_rate_used`, `project_brief`, `stage` (`NEW` | `QUALIFIED` | `CALL_BOOKED` | `PROPOSAL_SENT` | `WON` | `LOST`), `utm_source`, `utm_medium`, `utm_campaign`, `referrer`, `client_timezone`, `consent_at`, `anonymized_at`).
6. **`public.meetings`** — 1:N scheduled calls per lead (`id`, `lead_id`, `external_booking_id` UNIQUE, `starts_at`, `ends_at`, `status` (`CONFIRMED` | `RESCHEDULED` | `CANCELLED` | `CONFLICT`), `meeting_url`), with partial unique index:
   ```sql
   CREATE UNIQUE INDEX idx_meetings_unique_confirmed_start
     ON public.meetings (starts_at)
     WHERE status = 'CONFIRMED';
   ```
7. **`public.lead_activities`** — Audit & internal note timeline (`id`, `lead_id`, `author_id`, `type` (`CREATED` | `STAGE_CHANGE` | `NOTE` | `BOOKING_CREATED` | `BOOKING_RESCHEDULED` | `BOOKING_CANCELLED` | `EMAIL_FAILED`), `body`, `created_at`).
8. **`public.chat_conversations`** *(Retained / Inactive in v2.2)* — Preserved with RLS enabled for historical/optional compatibility; no longer exposed in the public UI or Admin navigation.
9. **`public.chat_messages`** *(Retained / Inactive in v2.2)* — Preserved with RLS enabled for historical/optional compatibility.

---

## 4. Supabase Storage Bucket (`portfolio-media`)
Created by migration `create_portfolio_media_bucket`:
- **Bucket ID / Name:** `portfolio-media` (`public = true`)
- **File Size Limit:** `5242880` bytes (5 MB)
- **Allowed MIME Types:** `image/png`, `image/jpeg`, `image/webp`, `image/avif` (SVG blocked to prevent stored XSS)
- **Object Key Format:** `work/<timestamp>-<12-hex>.<ext>`
- **Storage RLS Policies (`storage.objects`):**
  - `portfolio_media_public_read` (`SELECT`, `TO anon, authenticated`): `bucket_id = 'portfolio-media'`
  - `portfolio_media_admin_insert` (`INSERT`, `TO authenticated`): `bucket_id = 'portfolio-media' AND private.has_admin_role(ARRAY['OWNER','ADMIN','EDITOR'])`
  - `portfolio_media_admin_update` (`UPDATE`, `TO authenticated`): same admin role check in `USING` + `WITH CHECK`
  - `portfolio_media_admin_delete` (`DELETE`, `TO authenticated`): same admin role check (enables automatic cleanup when an admin replaces or deletes a project photo)

---

## 5. Table RLS Matrix (Consolidated)

| Table | `anon` | `authenticated` (Admin Roles) |
| :--- | :--- | :--- |
| `site_settings` | `SELECT` (`id = 'global'`) | `SELECT` all; `UPDATE` `OWNER`/`ADMIN` |
| `services` | `SELECT` (`is_published = true AND archived_at IS NULL`) | Single consolidated `SELECT`; `INSERT`/`UPDATE`/`DELETE` `OWNER`/`ADMIN`/`EDITOR` |
| `case_studies` | `SELECT` (`status = 'PUBLISHED'`) | Single consolidated `SELECT`; `INSERT`/`UPDATE`/`DELETE` `OWNER`/`ADMIN`/`EDITOR` |
| `leads` | `INSERT` (`consent_at IS NOT NULL`) | `SELECT`/`INSERT`/`UPDATE`/`DELETE` `OWNER`/`ADMIN` only (`EDITOR` blocked) |
| `meetings` / `lead_activities` | None | `OWNER`/`ADMIN` only |
| `chat_conversations` / `chat_messages` | Scoped inserts (inactive in UI) | `OWNER`/`ADMIN` only |
| `admin_users` | None | `SELECT` own row or `OWNER`; `INSERT`/`UPDATE`/`DELETE` `OWNER` only |

---

## 6. Seeded Production Baseline
- `site_settings`: 1 row (`id = 'global'`, `company_name = 'Softwave Solutions'`, `show_whatsapp_widget = true`, `show_live_chat_widget = false`, `whatsapp_template = 'Hello Softwave Solutions! I would like to book a free consultation.'`)
- `services`: 4 published core services
- `case_studies`: 3 published showcase case studies
- `admin_users` + `auth.users`: 1 active `OWNER` account (`admin@softwavesolution.com` — rotate default password in Supabase Auth Dashboard before public launch)
