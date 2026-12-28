# API & Realtime Specification — v2.1
## Softwave Solutions — Next.js 15 Route Handlers + Supabase

| Field | Details |
| :--- | :--- |
| **Version** | 2.1 (Live Production Endpoints on `https://softwave-solutions.vercel.app`) |
| **Auth Mechanism** | Supabase Auth SSR cookies issued by `POST /api/admin/login`, enforced via `requireAdminApi()` + PostgreSQL/Storage RLS. |
| **CSRF Protection** | All non-GET admin mutations verify `Origin` against same-origin `x-forwarded-host`/`host`, `req.nextUrl.origin`, `VERCEL_URL`, `VERCEL_PROJECT_PRODUCTION_URL`, and `NEXT_PUBLIC_SITE_URL`. |

---

## 1. Public & Health Endpoints

| Method | Path | Purpose | Auth / Guards |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Probes live Supabase `public.site_settings`. Returns `200 { status: "ok", db: "up", provider: "supabase" }` or `503 { status: "degraded", db: "down" }`. | Public (`no-store`) |
| `POST` | `/api/intake` | Submits `#book` / `/book` consultation lead. Validates Zod `.strict()`, Turnstile, Upstash Redis 5/hr/IP, normalizes USD/BDT, creates `SW-XXXXXX` lead in `public.leads`, returns `201 { referenceCode, confirmationToken }`. | Public + Turnstile + Rate Limit |
| `POST` | `/api/chat/sessions` | Starts visitor live chat session in `public.chat_conversations` (and optional first message in `chat_messages`), returning `{ conversationId, visitorToken }`. | Public + Turnstile + Rate Limit |
| `POST` | `/api/chat/conversations/[id]/messages` | Appends a visitor message authenticated by `x-visitor-token` hash match. | Scoped `visitorToken` |
| `POST` | `/api/webhooks/calcom` | Verifies Cal.com HMAC signature and syncs `BOOKING_CREATED` / `RESCHEDULED` / `CANCELLED` into `public.meetings`. | Raw-body HMAC |

---

## 2. Admin Authentication Endpoint

### `POST /api/admin/login`
- **Body:** `{ "email": "admin@softwavesolution.com", "password": "..." }` (Zod `.strict()`)
- **Behavior:**
  1. Verifies same-origin CSRF header.
  2. Reads Supabase config at runtime (`NEXT_PUBLIC_SUPABASE_URL || SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || NEXT_PUBLIC_SUPABASE_ANON_KEY || SUPABASE_ANON_KEY`); returns explicit `500` diagnostic error if missing.
  3. Authenticates via `supabase.auth.signInWithPassword` using an in-memory merged cookie jar so the immediate `public.admin_users` (`is_active = true`) authorization query runs with the fresh session in the same request.
  4. Attaches all Supabase SSR `Set-Cookie` headers onto the `200 OK` response: `{ ok: true, admin: { email, name, role } }`.

---

## 3. Admin Portfolio & Image Upload Endpoints (Supabase)

| Method | Path | Roles | Behavior |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/admin/uploads/work-image` | `OWNER`, `ADMIN`, `EDITOR` | Accepts `multipart/form-data` (`file`), validates `PNG`/`JPEG`/`WebP`/`AVIF` & `<= 5 MB` (rejects SVG), uploads to Supabase Storage bucket `portfolio-media`, returns `201 { url, objectKey, sizeBytes, contentType }`. |
| `GET` | `/api/admin/work` | `OWNER`, `ADMIN`, `EDITOR` | Lists all rows from `public.case_studies` ordered by `updated_at DESC`. |
| `POST` | `/api/admin/work` | `OWNER`, `ADMIN`, `EDITOR` | Creates a case study (auto-generating slug if omitted, attaching `coverImageUrl` & `coverObjectKey`), revalidates `/`, `/work`, and `case-studies` cache tags. |
| `GET` | `/api/admin/work/[id]` | `OWNER`, `ADMIN`, `EDITOR` | Fetches a single case study by UUID. |
| `PATCH` | `/api/admin/work/[id]` | `OWNER`, `ADMIN`, `EDITOR` | Updates project fields or status (`DRAFT`/`PUBLISHED`/`ARCHIVED`). Deletes replaced cover photo from `portfolio-media` Storage automatically and revalidates public pages. |
| `DELETE` | `/api/admin/work/[id]` | `OWNER`, `ADMIN`, `EDITOR` | Deletes project row from `public.case_studies`, removes its `cover_object_key` from `portfolio-media` Storage, and revalidates public pages. |

---

## 4. Admin Services, Settings, Leads CRM & Live Chat Endpoints (Supabase)

| Method | Path | Roles | Behavior |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` | `/api/admin/services` | `OWNER`, `ADMIN`, `EDITOR` | Lists or creates rows in `public.services` with instant ISR revalidation. |
| `PATCH` | `/api/admin/services/[id]` | `OWNER`, `ADMIN`, `EDITOR` | Updates service details, pricing, timeline, publish flag, or archive timestamp. |
| `GET` / `PATCH` | `/api/admin/settings/site` | `OWNER`, `ADMIN` | Reads or updates singleton `public.site_settings` (`id = 'global'`) with instant revalidation. |
| `GET` / `POST` | `/api/admin/leads` | `OWNER`, `ADMIN` | Queries/searches `public.leads` or creates a manual lead (`source = 'MANUAL'`). |
| `PATCH` | `/api/admin/leads/[id]` | `OWNER`, `ADMIN` | Updates lead stage/fields and logs `STAGE_CHANGE` in `public.lead_activities`. |
| `POST` | `/api/admin/leads/[id]/notes` | `OWNER`, `ADMIN` | Appends an internal admin `NOTE` to `public.lead_activities` (blocks anonymised leads). |
| `GET` | `/api/admin/leads/export` | `OWNER`, `ADMIN` | Streams formula-escaped CSV (`csvSafe`) of leads. |
| `GET` | `/api/admin/chat/conversations` | `OWNER`, `ADMIN` | Lists open/closed visitor chats with unread counts. |
| `PATCH` | `/api/admin/chat/conversations/[id]` | `OWNER`, `ADMIN` | Marks conversation read (`unread_admin_count = 0`) or closes it. |
| `GET` / `POST` | `/api/admin/chat/conversations/[id]/messages` | `OWNER`, `ADMIN` | Loads thread history or persists an admin reply to `public.chat_messages`. |
| `POST` | `/api/admin/chat/conversations/[id]/convert` | `OWNER`, `ADMIN` | Idempotently converts chat conversation into a CRM lead (`source = 'LIVE_CHAT'`). |

---

## 5. Supabase Realtime Contracts
- **Admin Inbox Channel (`admin-chat-realtime`):** Subscribes to `postgres_changes` on `public.chat_conversations` (`*`) and `public.chat_messages` (`INSERT`) — authorized by `OWNER`/`ADMIN` RLS.
- **Visitor Broadcast Channel (`chat:<conversation_id>`):** Admin replies persist via `POST /api/admin/chat/conversations/[id]/messages` and broadcast `event: "message:new"` so visitors receive messages instantaneously without polling.
