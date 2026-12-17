# Unlockd

Adults-only (18+) creator pack marketplace for Portugal and the EU. Next.js (App Router) + Supabase (EU region) + private S3-compatible storage with signed URLs.

Each pack has a one-time price and an access duration set by the creator: a number of days, or unlimited (until the buyer deletes their account). A purchase stores the duration at checkout and its expiry date when payment is confirmed, so changing a pack's duration later never affects existing buyers.

## Setup
1. `cp .env.example .env.local` and fill in the empty values (Supabase URL and publishable key are already set; get `SUPABASE_SECRET_KEY` from Dashboard > Project Settings > API Keys).
2. Supabase project `unlockd` (EU, ref `ssaybplpiidvgeqvwlka`) via the CLI in devDependencies: `npx supabase login`, `npx supabase link --project-ref ssaybplpiidvgeqvwlka`, then `npx supabase db push --dry-run` and `npx supabase db push` to apply `supabase/migrations`. New migrations: `npx supabase migration new <name>`.
3. Auth settings (site URL, redirect URLs, email confirmation) live in `supabase/config.jsonc`; apply with `npx supabase config push`. Add the production `<NEXT_PUBLIC_SITE_URL>/auth/callback` there before launch.
4. Create a private bucket (Cloudflare R2 or Backblaze B2) and allow `PUT` and `GET` from the app origin in its CORS settings (uploads go straight from the browser). In development you can skip this: without `STORAGE_ENDPOINT`, files go to a private Supabase Storage bucket `dev-content` that the app creates on first upload (Supabase free plan: 50 MB per file). Set `DEV_AUTO_VERIFY=true` too, so the scan stub approves uploads.
5. `npm install && npm run dev`

### Local testing without providers
With `DEV_AUTO_VERIFY=true` (ignored in production builds), age verification, creator KYC and the CSAM scan approve instantly. With `PAYMENT_PROVIDER=mock` as well, checkout goes to a test page that confirms the payment through the same code as the real webhook.

### RLS smoke test
`supabase/tests/rls_smoke.sql` exercises the policies on a plain Postgres after `supabase/tests/local_shim.sql` and the migrations.

## Main flows
- `/signup`, `/login`: email and password; sign-up records the age declaration and terms consents.
- `/account`: display name, age verification, become a creator.
- `/studio`: identity verification, packs (thumbnail, title, description, price, access duration, uploads, previews, publish), services (thumbnail, title, description, price, delivery time), orders to deliver, posts.
- `/p/[id]`: pack page with thumbnail, previews, paywall and checkout (immediate-access consent).
- `/s/[id]`: service page; the buyer adds a request note at checkout (service-performance consent) and the creator marks the order delivered from the studio.
- `/api/webhooks/payments`: the only place that grants or revokes access.
- `/library`: packs (active and expired) and service orders with delivery status.
- `/`: feed. Signed-out visitors confirm they are 18+, then see posts with adult media blurred; signed-in users see everything except buyers-only posts. "Following" tab and "Online now" creators with chat.
- `/u/[handle]`: profile with posts; creators also have Packs, Services and Feedback tabs (`/c/[handle]` redirects here). Buyers with active access can message the creator (`/messages`).
- `/explore` (search and categories), `/notifications`, `/saved`, `/studio/earnings` (balance, sales, payouts).
- `/report`: DSA content report form.

## Status
Sample data: sample creators, posts, chats, notifications and earnings come from `src/lib/data/mock.ts`, read through `src/lib/data/index.ts`. They show in development and are off in production; `SAMPLE_DATA=on` or `off` overrides that. Follows, saved posts and blocks about sample people are kept in cookies (`src/lib/data/prefs.ts`); for real accounts they are stored in Supabase. Earnings and payouts stay sample data until the payment provider is wired. Migration 0006 adds usernames for every account, posts and comments by any account, chat between any two accounts, blocks, follows, saved posts and hourly rate limits; `supabase/tests/social_smoke.sql` checks it on a local Postgres. Comments on sample posts stay in server memory. Migration 0007 adds thumbnails on packs and services, the `services` table and service orders on `purchases` (request note, delivered date); thumbnails are shown only after the CSAM scan marks them clean. `supabase/tests/services_smoke.sql` checks it. Migration 0008 adds buyer feedback (one per paid purchase, rated from the library), in-app notifications written by triggers (follow, comment, new chat, sale, feedback, delivered order) and creator categories for Explore; `supabase/tests/feedback_smoke.sql` checks it (run after services_smoke). Online creators come from a Supabase Realtime presence channel (`src/components/presence/PresenceProvider.tsx`): creators announce their account id while a page is open, and only ids that belong to a creator are shown.

Stubbed: payment provider (`src/lib/payments/ccbill.ts`), age verification, creator KYC, CSAM scanning (`src/lib/compliance/`), DSA report review workflow, account deletion UI.
Legal wording (consent texts, terms) is draft and needs lawyer validation.
