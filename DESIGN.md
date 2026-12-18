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

<!-- impeccable:design-map -->
Name: Unlockd
Colors: primary: soft-lilac #c4a1ff; secondary: live-mint #7ee2b0; neutral: velvet-plum #17121f; status: danger #ff98a4; neutral: surface #1f1929; neutral: text #f3eef8; status: warn #ffd27a
Fonts: Onest (display, headline, title, body, label, price)
Spacing: xs 0.25rem, sm 0.5rem, md 1rem, lg 1.5rem, xl 2rem
Radius: sm 8px, md 12px, lg 18px, dialog 22px, pill 999px
North Star: "The Velvet Room"
Rules:
- The One Voice Rule. Soft Lilac is the only accent.
- The Mint Means Now Rule. Live Mint marks presence and completed success only.
- The Ink On Lilac Rule. Anything filled with lilac carries `lilac-ink` text so contrast holds at small sizes.
- The Tabular Money Rule. Every price, count and balance uses `font-variant-numeric: tabular-nums` and weight 700–750.
- The Weight Before Size Rule. Step hierarchy by weight and tone first; the page tops out at 1.875rem.
- The Plum Shadow Rule. Shadows are tinted with the plum ink (`rgba(5, 2, 10, …)`), never neutral grey or black, and never coloured glows.
Elevation:
- Float: 0 10px 30px -12px rgba(5, 2, 10, 0.7), 0 2px 6px rgba(5, 2, 10, 0.35)
- Ring: 0 0 0 2px var(--bg)
Don't:
- Don't use neon, hot pink, red-light glow or nightclub styling; it reads as sleazy, not private.
- Don't drift into cold blue-grey SaaS-dashboard neutrals; the neutrals stay warm plum.
- Don't use Live Mint for anything but presence and success.
- Don't use coloured glows or grey/black shadows; shadows are plum-tinted.
- Don't introduce a second display typeface or sizes above 1.875rem inside the app.
Do:
- Do keep Soft Lilac as the only accent and put `lilac-ink` text on every lilac fill.
- Do show locked content through the Veil, with the reason and the way in, rather than hiding it.
- Do use tabular numerals at 700–750 weight for every price, count and balance.
- Do build structure from plum surface steps and 1px hairlines first, adding soft plum-tinted lift only where it clarifies.
- Do keep feedback quiet: tonal hover steps, a 0.98 press, a 2px lilac focus ring, 160ms on the shared ease, and respect reduced motion.
Full: .impeccable/design-full.md (read a section when you need its detail)
