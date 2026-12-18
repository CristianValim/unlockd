---
name: Unlockd
description: Adults-only creator packs. Pay once per pack.
colors:
  velvet-plum: "#17121f"
  rail-plum: "#120e19"
  surface: "#1f1929"
  surface-2: "#2a2236"
  surface-3: "#352b43"
  line: "#342b40"
  line-strong: "#4b3e5c"
  text: "#f3eef8"
  text-2: "#bdb3cb"
  text-3: "#958aa6"
  soft-lilac: "#c4a1ff"
  soft-lilac-hover: "#d4b9ff"
  lilac-ink: "#1d1030"
  lilac-wash: "rgba(196, 161, 255, 0.12)"
  lilac-line: "rgba(196, 161, 255, 0.38)"
  live-mint: "#7ee2b0"
  danger: "#ff98a4"
  warn: "#ffd27a"
typography:
  display:
    fontFamily: "Onest, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.3
  price:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 750
    lineHeight: 1.1
    fontFeature: "tnum"
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  dialog: "22px"
  pill: "999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.soft-lilac}"
    textColor: "{colors.lilac-ink}"
    rounded: "{rounded.pill}"
    padding: "0 1.05rem"
    height: "2.5rem"
  button-primary-hover:
    backgroundColor: "{colors.soft-lilac-hover}"
  button-secondary:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "0 1.05rem"
    height: "2.5rem"
  button-secondary-hover:
    backgroundColor: "{colors.surface-3}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-2}"
    rounded: "{rounded.pill}"
    padding: "0 1.05rem"
    height: "2.5rem"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0.65rem 0.8rem"
  input-focus:
    backgroundColor: "{colors.surface-2}"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "1rem"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.pill}"
    padding: "0.35rem 0.8rem"
  chip-selected:
    backgroundColor: "{colors.lilac-wash}"
    textColor: "{colors.text}"
  nav-item-active:
    backgroundColor: "{colors.lilac-wash}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0.6rem 0.75rem"
  bubble-mine:
    backgroundColor: "{colors.soft-lilac}"
    textColor: "{colors.lilac-ink}"
    padding: "0.55rem 0.85rem"
  bubble-theirs:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text}"
    padding: "0.55rem 0.85rem"
---

# Design System: Unlockd

## Overview

**Creative North Star: "The Velvet Room"**

Unlockd is a private room after dark. The ground is a deep, warm plum rather than black. Surfaces are a few close steps lighter, and the only colour that speaks is one soft lilac, used for action, selection and anything that belongs to you. Locked content never sits behind a blank wall. It stays in place, frosted, with the reason it is locked and the way in written on top. The room is intimate without being seedy, and organised without feeling corporate.

Interaction is quiet and precise. Buttons are soft pills, corners are generously rounded, and state changes are small and exact: a tonal step on hover, a 2% press, a lilac border when something is chosen. Nothing bounces, glows or shouts. The density is that of a social app (feed column, side rail, compact lists), so hierarchy comes from weight, tone and spacing, not size jumps.

This is a dark-only system today. Rejected outright: neon, hot pink, red-light glow and the nightclub clichés of adult sites, and also the cold blue-grey of a SaaS dashboard.

**Key Characteristics:**
- Warm plum ground with three tonal surface steps; no pure black, no pure white.
- One accent (Soft Lilac) for action, selection, ownership and focus.
- Live Mint is reserved for presence: who is online right now.
- Locked content is frosted in place (the veil), never removed.
- Pill-shaped controls, 12–18px containers, 1px hairline borders.
- Onest throughout; tabular numerals for every price and count.

## Colors

A warm, low-light palette: plum neutrals that read as velvet, one lilac voice and one mint signal.

### Primary
- **Soft Lilac** (`soft-lilac`): every primary button, the active nav item's icon, selected tabs' underline, focus rings, unread dots and counts, your own chat bubbles, star ratings, the earnings figure and chart bars. Its hover step is `soft-lilac-hover`. Text on a lilac fill is always Lilac Ink (`lilac-ink`), never white.
- **Lilac Wash** (`lilac-wash`) and **Lilac Line** (`lilac-line`): the quiet forms of the accent. Wash fills selected nav items, chips, consent rows and the primary earnings cell; Line is the border of a hovered card or a selected chip.

### Secondary
- **Live Mint** (`live-mint`): presence dots, the online ring, "Online now" headers, and success states (paid, sent, rules met).

### Neutral
- **Velvet Plum** (`velvet-plum`): the page ground and the theme colour.
- **Rail Plum** (`rail-plum`): the side rail and mobile tab bar, one step darker than the page so the frame recedes.
- **Surface / Surface 2 / Surface 3** (`surface`, `surface-2`, `surface-3`): cards and panels; nested fills, menus and inputs on focus; hovers inside menus and empty chart bars.
- **Line / Line Strong** (`line`, `line-strong`): hairline borders on cards and dividers; inputs, menus and dialogs.
- **Text / Text 2 / Text 3** (`text`, `text-2`, `text-3`): primary copy; secondary copy and inactive nav; metadata, timestamps and placeholders.

### Status
- **Danger** (`danger`), **Warn** (`warn`): errors and refunds; pending states, verification callouts and the 18+ badge. Both appear as text on a 7–10% tint of themselves, never as solid fills.

### Named Rules
**The One Voice Rule.** Soft Lilac is the only accent. If a second colour wants attention, it must be a status (mint, warn, danger) with a factual meaning, not decoration.

**The Mint Means Now Rule.** Live Mint marks presence and completed success only. Never use it for buttons, links or branding.

**The Ink On Lilac Rule.** Anything filled with lilac carries `lilac-ink` text so contrast holds at small sizes.

## Typography

**Display Font:** Onest (with system-ui, -apple-system, Segoe UI, Roboto)
**Body Font:** Onest
**Label/Mono Font:** Onest with tabular numerals for figures

**Character:** One humanist-geometric sans used at many weights (400–800). Warmth comes from Onest's open shapes; hierarchy comes from weight steps (550, 600, 650, 700, 750) and slight negative tracking on headings.

### Hierarchy
- **Display** (700, 1.875rem, 1.2, -0.025em): auth page headlines only.
- **Headline** (700, 1.625rem, 1.2): page titles (h1).
- **Title** (650, 1.1875rem, 1.2): section headings (h2); card titles drop to 1rem at 650.
- **Body** (400, 0.9375rem, 1.5): all running text; bios and descriptions cap at 60ch.
- **Label** (600, 0.8125rem): field labels, tabs, chips, metadata rows, status pills (0.75rem).
- **Price** (750, 1.0625–2rem, tabular): every money figure, sized to its container.

### Named Rules
**The Tabular Money Rule.** Every price, count and balance uses `font-variant-numeric: tabular-nums` and weight 700–750.

**The Weight Before Size Rule.** Step hierarchy by weight and tone first; the page tops out at 1.875rem. Don't add bigger display sizes inside the app.

## Layout

A fixed side rail (15.5rem) with a centred content column (max 58rem, 2rem / 1.5rem padding). The feed uses a 38rem column plus a 19rem sticky aside; product pages split media and a sticky buy panel (1.35fr / 1fr, max 70rem); account settings use a 15rem intro column beside each card. Messages run full height: a 21rem chat list beside the open chat.

Breakpoints are content-driven: 1180px hides the feed aside (online creators move into a horizontal strip), 900px swaps the rail for a blurred sticky top bar and a five-item bottom tab bar, and 860/760/600/560/480px collapse product, studio, profile and form rows to one column. Bottom padding grows to 6.5rem on mobile to clear the tab bar.

Spacing rhythm is rem-based around 0.25rem steps; cards pad 1rem, lists gap 0.75rem, sections are separated by 2rem.

## Elevation & Depth

Structure comes from tone and hairlines: each surface is one plum step lighter than what it sits on, edged with a 1px `line` border. Floating layers (menus, popovers, the age gate, mini chat windows, toasts) carry the shared shadow. The system now allows more lift than it uses: cards may take a soft shadow when it clarifies that they are interactive or raised, provided it stays as quiet as the ambient shadow below.

### Shadow Vocabulary
- **Float** (`box-shadow: 0 10px 30px -12px rgba(5, 2, 10, 0.7), 0 2px 6px rgba(5, 2, 10, 0.35)`): menus, inbox popovers, chat windows, the age-gate dialog, toasts, the auth art panel.
- **Ring** (`box-shadow: 0 0 0 2px var(--bg)`): cuts presence and unread dots out of whatever they overlap.

### Named Rules
**The Plum Shadow Rule.** Shadows are tinted with the plum ink (`rgba(5, 2, 10, …)`), never neutral grey or black, and never coloured glows.

## Shapes

Soft, rounded and consistent. Controls are full pills (999px): buttons, chips, search, comment inputs, status pills, toasts. Containers step up with size: 8px for small tiles and menu items, 12px for inputs, list rows and media grids, 18px for cards and panels, 22px for dialogs. Chat bubbles use 18px with one tucked 6px corner toward the speaker. Borders are always 1px hairlines (1.5px only on custom checkboxes); dashed borders mark drop zones and empty states.

## Components

### Buttons
Quiet, pill-shaped, confident in colour but not in motion.
- **Shape:** full pill (999px), 2.5rem tall (2rem small, 3rem on auth submit).
- **Primary:** Soft Lilac fill, Lilac Ink text, weight 650, 0 1.05rem padding.
- **Hover / Focus / Active:** lighter lilac on hover; 2px lilac focus ring offset 2px; scale 0.98 on press; 160ms on the shared ease `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Secondary:** Surface 2 fill, Line Strong border, Text colour; hover steps to Surface 3.
- **Ghost / Link / Danger:** transparent with Text 2; link has no padding; danger is transparent with danger text and a 45% danger border.
- **Icon button:** 2.25rem circle, transparent, Text 2; pressed state turns lilac.

### Chips
- **Style:** pill, Surface fill, Line border, Text 2, 0.8125rem / 600.
- **State:** selected uses Lilac Wash with Lilac Line border; checkbox chips in the studio fill solid lilac with Lilac Ink when checked.

### Cards / Containers
- **Corner Style:** 18px.
- **Background:** Surface on the plum ground; nested items on Surface 2.
- **Shadow Strategy:** flat by default; see Elevation & Depth.
- **Border:** 1px Line; interactive cards shift to Lilac Line on hover and pack cards lift 2px.
- **Internal Padding:** 1rem (0.85rem 1rem 1rem on pack cards).

### Inputs / Fields
- **Style:** Surface fill, Line Strong border, 12px radius, 0.65rem 0.8rem padding; lilac caret.
- **Focus:** border turns lilac and the fill steps to Surface 2; no glow.
- **Error / Disabled:** errors sit in a danger-tinted box below; disabled controls drop to 55% opacity.

### Navigation
- **Rail:** Rail Plum, wordmark with a lilac mark and a warn-coloured 18+ badge; items are 12px-rounded rows in Text 2 at 550, hover to Surface, active to Lilac Wash with a lilac icon; unread counts are lilac pills.
- **Tabs:** text tabs with a 2px lilac underline on the active one.
- **Mobile:** blurred top bar plus a five-item bottom tab bar; active tab text turns lilac.

### The Veil (signature)
Locked media stays in its slot, blurred 26px and scaled 1.15, under a faint 135° lilac hairline pattern. A round lock badge (lilac icon, lilac-line border) and one line saying why it is locked and how to unlock sit centred on top. Text-only locked posts blur 7px. Used on feed posts, pack covers, gallery tiles and Explore tiles.

### Chat
Their bubbles on Surface 2, yours in Soft Lilac with Lilac Ink; 18px radius with the tucked corner. The composer is a 22px-rounded textarea with a round lilac send button. Mini chat windows dock bottom-right on desktop.

## Do's and Don'ts

### Do:
- **Do** keep Soft Lilac as the only accent and put `lilac-ink` text on every lilac fill.
- **Do** show locked content through the Veil, with the reason and the way in, rather than hiding it.
- **Do** use tabular numerals at 700–750 weight for every price, count and balance.
- **Do** build structure from plum surface steps and 1px hairlines first, adding soft plum-tinted lift only where it clarifies.
- **Do** keep feedback quiet: tonal hover steps, a 0.98 press, a 2px lilac focus ring, 160ms on the shared ease, and respect reduced motion.

### Don't:
- **Don't** use neon, hot pink, red-light glow or nightclub styling; it reads as sleazy, not private.
- **Don't** drift into cold blue-grey SaaS-dashboard neutrals; the neutrals stay warm plum.
- **Don't** use Live Mint for anything but presence and success.
- **Don't** use coloured glows or grey/black shadows; shadows are plum-tinted.
- **Don't** introduce a second display typeface or sizes above 1.875rem inside the app.
