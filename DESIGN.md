---
name: unlockd
description: Adults-only creator packs. Pay once per pack.
colors:
  night-plum: "#0c0a0f"
  rail-glass: "rgba(16, 13, 21, 0.72)"
  surface: "#16121b"
  surface-2: "#1f1a26"
  surface-3: "#2a2332"
  material: "rgba(30, 24, 38, 0.58)"
  line: "rgba(236, 226, 255, 0.08)"
  line-strong: "rgba(236, 226, 255, 0.16)"
  text: "#f6f2fa"
  text-2: "#bdb4c8"
  text-3: "#91889e"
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
    fontSize: "2.25rem"
    fontWeight: 750
    lineHeight: 1.1
    letterSpacing: "-0.03em"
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
    fontSize: "0.8125rem"
    fontWeight: 750
    lineHeight: 1.1
    fontFeature: "tnum"
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  bar: "16px"
  pill: "999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.75rem"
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
  price-button:
    backgroundColor: "{colors.soft-lilac}"
    textColor: "{colors.lilac-ink}"
    typography: "{typography.price}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "2.125rem"
  pack-bar:
    backgroundColor: "{colors.material}"
    textColor: "{colors.text}"
    rounded: "{rounded.bar}"
    padding: "0.5rem 0.5rem 0.5rem 0.9rem"
  segmented:
    backgroundColor: "{colors.material}"
    textColor: "{colors.text-2}"
    rounded: "{rounded.pill}"
    padding: "3px"
  segmented-selected:
    backgroundColor: "rgba(255, 255, 255, 0.11)"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "0.45rem 1.15rem"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "1rem"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    padding: "0.65rem 0.8rem"
  input-focus:
    backgroundColor: "{colors.surface-2}"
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

# Design System: unlockd

## Overview

**Creative North Star: "The Afterglow"**

unlockd is a dark room where the creators' work is the only light source. The ground is a near-black plum; colour enters the page from the artwork itself, which casts a soft glow of its own hue onto the dark around it, and from the creator's own colour behind their profile. Everything the visitor operates (navigation, the pack a post belongs to, tabs, the lock on locked content) is a thin pane of glass laid over that content, taking its colour from what is behind it.

The finish reference is Apple's App Store and Music, with Instagram's feed grammar: one centred column, media first, avatar rings for who is online now, a segmented control for sections, App Store-style pack covers with a price button. The craft is in restraint: one accent (lilac), hairlines instead of borders, a few deep soft shadows, and motion that only answers the pointer.

It rejects the generic adult-site look (neon, hot pink, red-light styling), the corporate-dashboard look (boxed cards, cold blue-grey neutrals), flat solid colour with no depth, and effects for their own sake.

**Key Characteristics:**
- Near-black plum ground with a faint fixed lilac light at the top.
- Content-coloured ambient glow behind media and behind the profile hero.
- Translucent glass chrome with 0.5px light hairlines; no bordered cards in the feed.
- Lilac is the only accent; mint means "online now" and success, nothing else.
- Onest throughout; hierarchy by weight and tone before size.

## Colors

A night palette: warm plum darks, warm off-white text, one soft lilac voice, and colour borrowed from the content.

### Primary
- **Soft Lilac** (soft-lilac): the brand's only accent. Primary buttons, price buttons, the active nav icon, focus rings, the lock icon, selected chips. Text on any lilac fill is Lilac Ink.
- **Lilac Wash / Lilac Line** (lilac-wash, lilac-line): the tinted background and outline for selected states that should not shout.

### Secondary
- **Live Mint** (live-mint): presence only (online dots, "online now" pills, the story ring) and completed success.

### Neutral
- **Night Plum** (night-plum): the page ground.
- **Rail Glass** (rail-glass) and **Material** (material): the two translucent glass fills. The rail is denser; Material is for chrome over content (pack bar, segmented control, lock, guest invite).
- **Surface, Surface 2, Surface 3**: opaque steps for inputs, panels, secondary buttons and hover states, in that order of lift.
- **Line / Line Strong**: hairline dividers between posts and around inputs.
- **Text, Text 2, Text 3**: primary copy, secondary copy, timestamps and metadata.
- **Danger / Warn**: errors and the 18+ age mark.

### Named Rules
**The One Voice Rule.** Soft Lilac is the only accent. A second brand colour never appears in the interface; other colour comes from content.

**The Mint Means Now Rule.** Live Mint marks presence and completed success only.

**The Ink On Lilac Rule.** Anything filled with lilac carries Lilac Ink text so contrast holds at small sizes.

**The Borrowed Colour Rule.** Hue beyond lilac and mint comes from the content: the media's own palette for its glow, the creator's hue for their hero light. Never invent decorative colour.

## Typography

**Display Font:** Onest (with system-ui, -apple-system, Segoe UI, Roboto)
**Body Font:** Onest

**Character:** One humanist grotesk at several weights. It reads friendly and private rather than glossy, and tight negative tracking on large sizes gives it the Apple-like polish.

### Hierarchy
- **Display** (750, 2.25rem, 1.1, -0.03em): the creator's name in the profile hero; 1.75rem on phones. The only text above 1.625rem.
- **Headline** (700, 1.625rem, 1.2): page titles.
- **Title** (650, 1.1875rem, 1.2): section headings; 1rem for card and pack titles.
- **Body** (400, 0.9375rem, 1.5): posts and bios; post bodies use 1.55 line height; bios cap at 60ch.
- **Label** (600, 0.8125rem, 1.3): buttons, segmented items (0.875rem), metadata, pills (0.75rem).

### Named Rules
**The Tabular Money Rule.** Every price, count and balance uses tabular numerals at weight 700–750.

**The Weight Before Size Rule.** Step hierarchy by weight and tone first; the profile name is the one display size.

## Layout

The app is a fixed glass rail (15.5rem) beside a content column. The feed is a single centred column of 38rem with 1.25rem side padding, with no side panel: who's online lives in the story row at the top of the feed. Posts are separated by 1.75rem of space and a hairline, not by boxes. The creator profile opens with a full-width hero (avatar, name, handle, stats, bio, actions) above a segmented control, with the posts column at the same 38rem width and the packs in an auto-fill grid of 15rem minimum columns.

At 900px and below, the rail becomes a glass top bar and a glass tab bar; feed media runs edge to edge with square corners while text stays inset by 1rem. At 700px and below, the profile hero stacks.

## Elevation & Depth

Depth comes from light, not from boxes. Three devices do all the work: the ambient content glow (a blurred field of the media's own colour behind it), glass (translucent fill, backdrop blur, 0.5px light hairline), and long, very soft plum-tinted shadows under media and covers. Panels are lit by a hairline, not boxed by a border.

### Shadow Vocabulary
- **Hairline** (`inset 0 0 0 0.5px rgba(255,255,255,0.11), inset 0 1px 0 rgba(255,255,255,0.05)`): the edge of every glass surface and panel.
- **Float** (`0 10px 30px -12px rgba(5,2,10,0.7), 0 2px 6px rgba(5,2,10,0.35)`): menus, popovers, the guest invite.
- **Media Drop** (`0 32px 64px -32px rgba(5,2,10,0.95)`): under post media; covers use a shorter version.
- **Ambient Glow** (media colour, `blur(80px)`, opacity 0.34, 0.5 on hover or focus): behind post media.

### Named Rules
**The Plum Shadow Rule.** Shadows are tinted with plum ink (`rgba(5, 2, 10, …)`), never neutral grey or black.

**The Glow Comes From Content Rule.** The only coloured glows are the media's own colour and the creator's hue in the profile hero. No glow on buttons, text or chrome.

**The Glass Over Content Rule.** Glass is for chrome that sits over or beside content. Content itself is never glass.

## Shapes

Generous, consistent rounding: media, covers and panels at 18px; the floating pack bar at 16px; inputs at 12px; buttons, pills, chips and the segmented control fully round. Media and covers carry a 0.5px inner light outline so their edges read against the dark. Avatars are circles; the online story ring is a 5px conic mint-to-lilac band around the avatar.

## Components

### Buttons
- **Shape:** fully round (999px), 2.5rem tall; small is 2rem.
- **Primary:** Soft Lilac fill, Lilac Ink text; hover lightens to Soft Lilac Hover; press scales to 0.98.
- **Secondary / Ghost:** Surface 2 fill (Surface 3 on hover), or transparent with Text 2 that gains a Surface 2 fill on hover.
- **Focus:** 2px lilac outline, 2px offset, on every interactive element.

### Price button
The way into every pack. A compact lilac pill (2.125rem, weight 750, tabular numerals) at the end of the pack bar and under every pack cover. It lightens when its row or card is hovered.

### Pack bar (signature)
The pack a post belongs to: a glass bar floating 0.75rem inside the bottom of the post's media, with a lilac pack icon, the pack title and count, and the price button. On text posts it sits as its own glass row.

### Cards / Containers
- **Pack card:** an App Store-style item: 4:3 cover (18px, media drop, lifts 3px on hover), title, two-line description, duration and price button.
- **Panel:** Surface fill, hairline, 18px, 1rem padding, no border.

### The Veil
Locked content stays in place, blurred heavily, under a soft dark vignette, with a glass lock disc, the reason ("For buyers of …"), and a primary unlock button with the price.

### Segmented control
A glass pill track (3px padding) holding the feed tabs and profile sections; the selected item is a slightly brighter glass pill with a tiny shadow.

### Stories (online now)
A horizontally scrolling row of 3.5rem avatars in mint-to-lilac rings with names below, faded at the edges; it replaces any side list of online creators.

### Inputs / Chips / Navigation
- **Inputs:** Surface fill, hairline border, 12px; focus moves to a lilac border on Surface 2.
- **Chips:** Surface fill pills; selected uses Lilac Wash with Lilac Line.
- **Rail navigation:** text with icons; hover gets a Surface fill, the current page gets Lilac Wash with a lilac icon.

## Do's and Don'ts

### Do:
- **Do** let the content light the page: set the post's glow from its media palette and the profile light from the creator's hue.
- **Do** use the glass material (Material fill, `saturate(1.7) blur(22px)`, hairline) for chrome over content.
- **Do** keep Soft Lilac as the only accent and put Lilac Ink on every lilac fill.
- **Do** show locked content through the Veil, with the reason and the way in, rather than hiding it.
- **Do** separate feed posts with space and a hairline, and keep media large with an 18px radius (square and edge to edge on phones).

### Don't:
- **Don't** use neon, hot pink, red-light glow or nightclub styling.
- **Don't** box feed posts in bordered cards or drift into cold blue-grey dashboard neutrals.
- **Don't** add coloured glows that don't come from content, or grey/black shadows.
- **Don't** use Live Mint for anything but presence and success.
- **Don't** introduce a second typeface or text larger than the profile name's 2.25rem.
