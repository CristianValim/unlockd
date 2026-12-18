# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary users with equal weight; neither side's surfaces are secondary.

- **Buyers (18+):** adults in Portugal and the EU who browse the feed and Explore, follow creators, buy packs and services, return to their library, and chat with creators.
- **Creators:** verified adults who sell packs and custom services. They work in the studio: identity verification, building and publishing packs, defining services, delivering orders, posting, and tracking earnings and payouts.

Signed-out visitors are a third, transient audience: they confirm they are 18+ and see the feed with adult media blurred.

## Product Purpose

An adults-only creator marketplace where buyers pay once for content packs or custom services, and creators get paid without running a subscription business. Success: buyers find and unlock content with confidence, and creators publish, deliver and get paid with little friction.

## Positioning

- **One-time packs, not subscriptions.** Each pack has a single price and a creator-set access duration (N days or unlimited). The duration is fixed at checkout, so later changes never affect existing buyers.
- **Services next to packs.** Custom paid requests with a buyer note and a delivery time, marked delivered from the studio.
- **Built for Portugal and the EU.** EU data region, DSA content reporting, EU consumer consents at checkout (immediate access, service performance).
- **Safety and trust as a visible promise.** Age verification for buyers, KYC for creators, CSAM scanning before any media or thumbnail is shown.

## Operating Context

- Feed (`/`) with a Following tab and "Online now" creators (realtime presence) with chat.
- Profiles (`/u/[handle]`) with posts; creators add Packs, Services and Feedback tabs.
- Pack (`/p/[id]`) and service (`/s/[id]`) pages with paywall and checkout.
- Library: active and expired packs, service orders with delivery status, feedback.
- Messages, notifications, saved posts, Explore search and categories.
- Studio: packs, services, orders, posts, earnings.
- Payment webhook is the only place access is granted or revoked.

## Capabilities and Constraints

- Next.js App Router, Supabase (EU region), private S3-compatible storage with signed URLs.
- Chat is open: any two accounts can message each other unless one has blocked the other (no purchase required). Creators therefore receive messages from non-buyers and need tools to tell them apart and manage them.
- Adults only (18+). Adult media is blurred for signed-out visitors; buyers-only posts stay hidden from non-buyers.
- Media and thumbnails are shown only after the CSAM scan marks them clean.
- Stubbed today: payment provider (CCBill), age verification, creator KYC, CSAM scanning, DSA report review, account deletion UI.
- Earnings and payouts are sample data until payments are wired.
- Legal wording (consents, terms) is draft and needs lawyer validation. Do not rewrite it as final copy.

## Brand Commitments

- Name: **unlockd**, always written in lowercase, including at the start of a sentence and in page titles. App icon at `public/icon.svg`, manifest at `public/manifest.webmanifest`.
- UI language: English now; Portuguese (pt-PT) localisation is planned. Write copy that can be translated (no idioms or wordplay that only works in English) and leave room for longer pt-PT strings.

## Evidence on Hand

- Sample creators, posts, chats, notifications and earnings in `src/lib/data/mock.ts` (development only).
- No real testimonials, creator counts, sales figures or press. Do not invent them.

## Product Principles

1. **Two sides, one product.** Buyer and creator surfaces get equal care; a fix on one side must not make the other worse.
2. **Clear terms at the moment of paying.** Price, access duration and what the buyer gets are stated plainly before checkout, never hidden in fine print.
3. **Trust is shown, not claimed.** Verification, scanning and reporting are real product states the UI reflects, not marketing badges.
4. **Respect consent and age boundaries.** Gating, blurring and buyers-only visibility are product rules, never weakened for engagement.
5. **Translatable by default.** Every string should survive a move to pt-PT.
