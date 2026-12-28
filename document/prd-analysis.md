# PRD Analysis & Evolution Log
## Softwave Solution — From v1.0 Draft → v1.1 MongoDB → v2.0 Live Supabase Build

> [!NOTE]
> This document summarizes the architectural audit history across versions and records what was fixed in the live **v2.0 Supabase + Liko Obsidian/Lime** implementation.

---

## 1. Key Audits & How v2.0 Resolved Them

| Audit Issue | Original Problem (v1.0 / v1.1) | How v2.0 Solved It |
| :--- | :--- | :--- |
| **Premature Multi-Tenant SaaS** | Framed as a \$9–\$79/mo multi-tenant SaaS for software agencies. | Scoped strictly to Softwave Solution's own B2B website + internal workspace first. |
| **Static String Time Slots & No DB** | `localStorage` single-file prototype with zero backend persistence. | Live **Supabase PostgreSQL 17** project (`softwave-solution`, `muximrqhwuahkpxootrf`) with 9 normalized tables and RLS. |
| **Complex Auth & Extra Chat Infra** | Required Google OAuth console setup + separate Socket.IO Node host on Railway/Render. | Switched to **Supabase Auth manual email/password login** (`/admin/login`) and **Supabase Realtime** (Postgres Changes + Broadcast) — zero separate server to manage! |
| **MongoDB Partial Index & Soft-Delete Friction** | MongoDB lacked FK constraints and forbade `$ne` in partial indexes. | PostgreSQL 17 natively supports foreign keys (`ON DELETE SET NULL / CASCADE`), `CHECK` constraints, and `CREATE UNIQUE INDEX ... WHERE status = 'CONFIRMED'`. |
| **Supabase RLS Performance Trap** | Initial migration created two permissive `SELECT` policies on `services` and `case_studies` for `authenticated`. | Caught via Supabase `get_advisors(performance)` and consolidated via migration `consolidate_select_rls_policies` — **0 multiple-permissive-policy warnings**. |
| **Navbar Clutter** | Public navbar exposed `Admin` and `USD / BDT` switcher. | Removed both from `Navbar.tsx`; kept clean editorial nav + Light/Dark toggle + `Book Appointment ↗` (Admin quietly linked in footer & `/admin/login`). |
| **Poster Capability Coverage** | Original poster listed only 5 legacy capabilities (missing AI/ML). | Generated updated 2×4 poster (`cover-softwave.png`) adding **ML & Deep Learning**, **AI Solutions**, and **Agentic AI** in matching brand style. |

---

## 2. Remaining Production Hardening Checklist (Before Public Domain Cutover)
1. **Enable Leaked Password Protection** in Supabase Dashboard → Authentication → Settings (flagged as `WARN` by `get_advisors(security)`).
2. **Rotate default admin password** (`admin@softwavesolution.com`) before deploying to production.
3. **Configure production secrets** in Vercel: `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, `UPSTASH_REDIS_REST_*`, `CONFIRMATION_TOKEN_SECRET`, and `NEXT_PUBLIC_SITE_URL`.
4. **Add inline CRUD modals** inside `/admin/work`, `/admin/services`, and `/admin/settings` (Milestone 2) + Supabase Storage bucket for case study cover uploads.
