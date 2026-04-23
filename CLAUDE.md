# CLAUDE.md — PaySpyre Consumer Demo
<!-- Read this file before every session. It is your briefing document for this project. -->

## Project Overview

PaySpyre is a dental-focused payments and call intelligence platform. This repository is the **Consumer Surface** — the front-facing experience for dental patients making payments, reviewing treatment cost breakdowns, setting up payment plans, and managing their payment history.

**Surface:** Consumer (patient-facing payments)  
**Audience:** Dental patients  
**Related surfaces:** admin-demo (admin/ops), patient-portal-demo (patient portal), vendor-portal-demo (vendor/partner)

See `SURFACE.md` for full surface documentation.

Owner: Dr. Michael Webster  
Status: Active development (demo)  
Repository: public — dmdwebster-collab/payspyre-consumer-demo

---

## PaySpyre Architecture (Shared Across All Surfaces)

PaySpyre is a multi-surface SaaS product. All surfaces share:
- Same Supabase backend with per-practice RLS isolation
- Same auth provider (Supabase Auth)
- Same design system (Tailwind + shadcn/ui)
- Same validation library (Zod)
- Same API convention (Next.js API routes under `/app/api/`)

Each surface has its own Next.js app with role-scoped routing and RLS-enforced data access.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React, TypeScript, Tailwind CSS |
| UI Components | shadcn/ui |
| Backend | Next.js API Routes + Supabase Edge Functions |
| Database | Supabase (Postgres with RLS, per-practice isolation) |
| Auth | Supabase Auth (JWT) |
| Payments | Stripe (hosted elements — never roll your own card capture) |
| AI Summary | Claude API — claude-sonnet-4-5 (treatment cost explanations) |
| Hosting | Digital Ocean App Platform |
| CDN/DNS | Cloudflare |
| CI/CD | GitHub Actions |
| Validation | Zod (all inputs) |

---

## Critical Rules — Payments + Patient Data

### NEVER:
- Log or store raw card numbers, CVVs, or PANs — tokenisation only via Stripe
- Display raw Stripe payment intent IDs in the consumer UI
- Store session data containing payment info in localStorage
- Trust client-provided payment amounts — validate server-side always
- Hard-code Stripe keys or any API credentials
- Bypass Supabase RLS — all queries scoped by `patient_id` and `practice_id`
- Commit `.env`, `.env.local`, or real credentials
- Use real patient or payment data in development — synthetic data only

### ALWAYS:
- Use Stripe hosted elements for all card capture
- Show clear, plain-English payment summaries before confirmation
- Include instalment plan details in every payment confirmation UI
- Validate all form inputs with Zod (client + server)
- Server components by default — payment state only in server-side session

---

## Planning Process

**Before writing any code:**
1. Enter plan mode
2. List all files to change
3. Confirm which Stripe flow is affected (payment intent, setup intent, subscription)
4. Any payment flow change requires plan mode review
5. Write checklist and wait for approval

**Subagent rule:** Propose breakdown for >3 file changes.

---

## Code Conventions

- Tailwind CSS only — no inline styles
- Server components by default
- shadcn/ui for all inputs, dialogs, tables
- Zod validation on every input
- Consumer-specific components in `/components/consumer/`
- Shared PaySpyre components in `/components/shared/`
- Payment flow components in `/components/payments/`

---

## Commands

### Auto-Approve (safe)
```bash
npm run lint
npm run typecheck
npm run test
git status
git diff
ls
cat [file]
supabase gen types typescript --local
curl [read-only public endpoint]
```

### Require Approval
```bash
git commit
git push
supabase db push
npm install [package]
# editing any .env file
# deleting any file
```

---

## Model Selection Guidance

| Task | Model |
|------|-------|
| Architecture planning | claude-opus-4-5 (plan mode) |
| Feature implementation | claude-sonnet-4-5 |
| Code review | claude-sonnet-4-5 |
| High-volume classification | claude-haiku-4-5 |

**Rule:** Opus plan → Sonnet execute → Sonnet review.

---

## Mistake Prevention Log
<!-- Append every Claude error here. Never delete entries. -->
- Payment amounts must always be validated server-side — never trust client-provided amounts
- Never show raw payment error messages to consumers — map Stripe error codes to friendly messages
- Always include a cancellation/confirmation step before charging — no silent charges
- Stripe publishable key is safe for client-side; secret key is server-side only
- All consumer routes must verify patient identity before showing payment history
