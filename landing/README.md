# Unlockd landing site

Public website for Unlockd (home, Terms, Privacy, Refunds & Chargebacks, 18+ notice and 2257 statement, Moderation & Reports, Contact). It is the URL to give CCBill as "Business Website for Processing". It is a standalone Next.js app exported as static files (`out/`), independent from the main app in the repository root.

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

## Deploy on GitHub Pages (current)
The workflow `.github/workflows/landing-pages.yml` builds `landing/` and publishes it on every push to `main` that touches `landing/`. One-time setup:
1. Repository **Settings > Pages > Build and deployment > Source**: choose **GitHub Actions**.
2. Merge this PR into `main` (or run the workflow by hand from the **Actions** tab).
3. The site is served at `https://cristianvalim.github.io/unlockd/`.

Custom domain (recommended for CCBill): add it under **Settings > Pages > Custom domain**, create the DNS record GitHub shows, and enable **Enforce HTTPS**. The workflow picks up the right base path automatically, so nothing in the code changes.

## Deploy on Vercel (alternative)
1. Import the GitHub repository in Vercel.
2. Set **Root Directory** to `landing`. Framework preset: Next.js. No environment variables needed.
3. Add the custom domain under Project > Settings > Domains.
