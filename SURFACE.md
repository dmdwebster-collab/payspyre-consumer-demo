# SURFACE.md — PaySpyre Consumer Surface

## Surface Identity

| Field | Value |
|-------|-------|
| Surface name | Consumer |
| Repository | dmdwebster-collab/payspyre-consumer-demo |
| Visibility | Public (demo) |
| Primary audience | Dental patients making payments |
| Authentication role | `patient` (or unauthenticated for one-time pay links) |
| URL pattern | `pay.payspyre.com` (prod) / `localhost:3002` (dev) |

---

## What This Surface Does

The Consumer surface is the patient-facing payment experience. It is optimised for clarity, trust, and conversion. Patients arrive here via a payment link from their dental practice.

Key flows:
- **One-time payment** — pay a treatment balance via Stripe hosted elements
- **Payment plan setup** — select an instalment plan, set up recurring payments
- **Payment confirmation** — receipt, summary, email confirmation
- **Treatment cost breakdown** — plain-English explanation of what they are paying for
- **Saved payment methods** — return patients can pay faster with saved cards (Stripe customer)

---

## How It Relates to Other Surfaces

```
PaySpyre Platform
├── Admin                        — Operators + practice admins
├── Consumer (this surface)      — Patients making payments
├── Patient Portal               — Patients reviewing history/treatment
└── Vendor Portal                — Partners, vendors, integrators
```

All surfaces share:
- Supabase backend (same database, per-surface RLS policies)
- Supabase Auth (role-scoped JWTs)
- Tailwind + shadcn/ui design system
- Zod validation library
- GitHub Actions CI/CD

---

## Consumer-Specific Data Access

- Patients are scoped to their own `patient_id` at all times
- Payment data is read/write for the authenticated patient only
- Treatment breakdown data is read-only (sourced from practice's treatment plan)
- Stripe payment methods are stored as Stripe customer tokens — no raw card data in our DB
- Unauthenticated one-time payments use a signed, time-limited payment link token

---

## Key Files in This Surface

```
/app                            — Next.js App Router
  /app/(consumer)/              — Consumer payment flows
  /app/api/payments/            — Payment API routes (server-side Stripe)
/components/consumer/           — Consumer-specific UI
/components/payments/           — Payment flow components (Stripe Elements)
/components/shared/             — Shared PaySpyre components
```

---

## Environment Variables Required

```bash
# See .env.example for full list
NEXT_PUBLIC_SUPABASE_URL=REPLACE_ME
NEXT_PUBLIC_SUPABASE_ANON_KEY=REPLACE_ME
SUPABASE_SERVICE_ROLE_KEY=REPLACE_ME       # server-side only
STRIPE_SECRET_KEY=REPLACE_ME               # server-side only
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=REPLACE_ME   # safe for client
STRIPE_WEBHOOK_SECRET=REPLACE_ME           # server-side only
```

*Never commit real values. Set in Digital Ocean App Platform environment dashboard.*
