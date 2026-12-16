# Unlockd landing site

Public website for Unlockd (home, Terms, Privacy, Refunds & Chargebacks, 18+ notice and 2257 statement, Moderation & Reports, Contact). It is the URL to give CCBill as "Business Website for Processing". It is a standalone static Next.js app, independent from the main app in the repository root.

## Before submitting to CCBill
1. Replace every `[PLACEHOLDER]` in `src/site.ts` (company legal name, NIF, address, registry, emails, phone, billing descriptor, 2257 custodian, last-updated date). All pages read from that file.
2. Make sure the support, abuse, privacy and legal mailboxes exist and are monitored.
3. Have a lawyer review all legal text. It is a draft.

## Run locally
```bash
cd landing
npm install
npm run dev
```

## Deploy on Vercel
1. Import the GitHub repository in Vercel.
2. Set **Root Directory** to `landing`. Framework preset: Next.js. No environment variables needed.
3. Add the custom domain under Project > Settings > Domains.

All pages are static, so any static-capable Next.js host also works.
