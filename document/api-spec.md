# API & Realtime Specification — v2.0
## Softwave Solution — Next.js App Router + Supabase

| Field | Details |
| :--- | :--- |
| **Version** | 2.0 (Live Supabase Baseline — supersedes v1.1 MongoDB/Socket.IO draft) |
| **Auth Model** | Supabase Auth manual email/password (`signInWithPassword`), cookie sessions refreshed via `src/middleware.ts`, server-side `requireAdminApi()` + PostgreSQL RLS |
| **Base URL** | `http://localhost:3000` (local) / `https://<domain>` (production) |

---

## 1. Conventions & Security Controls
- **IDs:** Standard Postgres `UUID` strings (`gen_random_uuid()`).
- **Validation:** Zod `.strict()` rejects unknown fields and non-primitive injection payloads (`400 VALIDATION_ERROR`).
- **CSRF Guard:** Every non-`GET` `/api/admin/*` route validates `Origin === NEXT_PUBLIC_SITE_URL` (`403 CSRF_ORIGIN_MISMATCH`).
- **Error Envelope:** `{ "error": { "code": "...", "message": "...", "details"?: [...], "requestId": "req_..." } }` with `Cache-Control: no-store`.
- **Rate Limits:** Upstash Redis sliding window (`5/hr/IP` on `/api/intake` & `/api/chat/sessions`; `120/min/user` on `/api/admin/*`, with graceful local fallback when Redis env vars are unset).

---

## 2. Public Endpoints

| Method | Path | Auth / Protection | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Pings Supabase `site_settings`; returns `200 { status: "ok", db: "up", provider: "supabase" }` or `503`. |
| `POST` | `/api/intake` | Turnstile + Redis `5/hr/IP` | Validates `#book` form with Zod `.strict()`, normalizes USD/BDT budget via `site_settings.bdt_per_usd_rate`, inserts into `public.leads` with `SW-XXXXXX`, sends optional Resend alerts, and returns `{ referenceCode, intakeToken, confirmationUrl, calcom? }`. |
| `GET` | `/book/confirmed/[code]?token=` | 24h HMAC token (`timingSafeEqual`) | Non-PII confirmation page (`X-Robots-Tag: noindex`, `Cache-Control: no-store`). |
| `POST` | `/api/chat/sessions` | Turnstile + Redis `5/hr/IP` | Creates `public.chat_conversations` (and optional initial `VISITOR` row in `public.chat_messages`), returning `201 { conversationId }`. |

---

## 3. Admin Endpoints (`/api/admin/*` — Supabase Auth Cookie Required)

| Method | Path | Allowed Roles | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/leads` | `OWNER`, `ADMIN` | Search (`q` across code, name, email, company) & filter (`stage`) live Supabase leads joined with `services(id, title)`. |
| `POST` | `/api/admin/leads` | `OWNER`, `ADMIN` | Create manual lead (`source = 'MANUAL'`) + append `NOTE` to `lead_activities`. |
| `PATCH` | `/api/admin/leads/[id]` | `OWNER`, `ADMIN` | Update `stage` or `needsReview` and append `STAGE_CHANGE` audit row to `lead_activities`. |
| `GET` | `/api/admin/leads/export` | `OWNER`, `ADMIN` | Formula-safe UTF-8 CSV export (prefixes leading `=`, `+`, `-`, `@`, `\t`, `\r` with `'`). |
| `GET` | `/api/admin/chat/conversations` | `OWNER`, `ADMIN` | Fetch latest 50 live chat threads ordered by `last_message_at DESC`. |
| `PATCH` | `/api/admin/chat/conversations/[id]` | `OWNER`, `ADMIN` | Close/reopen thread or reset `unread_admin_count = 0` (`markRead: true`). |
| `GET` | `/api/admin/chat/conversations/[id]/messages` | `OWNER`, `ADMIN` | Load chronological message history for an admin chat thread. |
| `POST` | `/api/admin/chat/conversations/[id]/messages` | `OWNER`, `ADMIN` | Insert `ADMIN` reply into `public.chat_messages` and update `chat_conversations.last_message_*`. |
| `POST` | `/api/admin/chat/conversations/[id]/convert` | `OWNER`, `ADMIN` | Idempotent 1-click conversion: creates `public.leads` (`source = 'LIVE_CHAT'`), links `chat_conversations.lead_id`, and logs `NOTE` in `lead_activities`. |

---

## 4. Supabase Realtime Protocol (Live Visitor ↔ Admin Chat)

Replaces the legacy standalone Socket.IO host with native **Supabase Realtime**:

1. **Visitor sends message:**
   - Browser inserts directly into `public.chat_messages` (`sender_type = 'VISITOR'`, allowed by strict `chat_msg_anon_insert` RLS policy).
   - Admin browser subscribed to `postgres_changes` (`INSERT` on `public.chat_messages` & `*` on `public.chat_conversations`, authorized via admin JWT + RLS) receives the message instantly.
2. **Admin replies:**
   - Admin calls `POST /api/admin/chat/conversations/{id}/messages` (persists row under admin RLS) and broadcasts `event: "message:new"` on Supabase Realtime channel `chat:{conversationId}`.
   - Visitor browser subscribed to `chat:{conversationId}` renders the plain-text reply immediately without needing any `SELECT` RLS access on `public.chat_messages` (zero cross-visitor PII leakage).
