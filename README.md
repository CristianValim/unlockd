# Unlockd

Adults-only (18+) creator pack marketplace for Portugal and the EU. Next.js (App Router) + Supabase (EU region) + private S3-compatible storage with signed URLs.

## Setup
1. `cp .env.example .env.local` and fill in values.
2. Apply `supabase/migrations/0001_init.sql` to an EU Supabase project.
3. `npm install && npm run dev`

## Status
Skeleton only. Stubbed: payment provider (`src/lib/payments/ccbill.ts`), age verification, creator KYC, CSAM scanning, DSA report handling, auth UI, session-refresh proxy.
Legal wording (consent text, terms) is draft and needs lawyer validation.
