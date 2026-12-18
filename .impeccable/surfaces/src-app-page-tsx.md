---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/u/[handle]/page.tsx"]
---

# Feed and creator profile

Scope: home feed (`/`) and creator profile (`/u/[handle]`), the first surfaces of the replacement world; the rest of the app inherits the shell and tokens. Mode: Experience (the creators' work leads).

Audience and job: adult buyers browsing privately, mostly on a phone in a dim room in the evening, deciding who to follow and which pack to unlock; creators checking how their work presents. Constraints: PRODUCT.md (18+ gating, buyers-only veil, pt-PT later); lilac stays the brand colour; avoid generic adult-site neon, cold SaaS dashboard, flat solid-colour blocks, and effect overload. Name is written all lowercase: "unlockd".

Craft bar: Apple Music / App Store (dark mode) and Instagram.

## Direction contract

THESIS: The category standard, played straight at Apple's finish: one centred feed of large media like Instagram, profiles like an Apple Music artist page. It refuses the boxed-card dashboard feed (bordered panels on a flat plum ground) the app has today.

OWN-WORLD: Near-black plum ground; depth comes from the content, not from fills: each post's artwork casts a soft ambient glow of its own colour onto the ground, and chrome (rail, tab bar, veil, pack bar, segmented control) is a translucent blurred material with 0.5–1px light hairlines. Lilac is the only accent (primary actions, active state, focus); mint is presence only. Onest throughout, tighter and larger at the top of the profile. Soft plum-tinted layered shadows; no bordered cards around posts.

STORY: The visitor sees who is online, scrolls large media, understands at once what is locked and what it costs, and unlocks a pack or opens a creator's page, where packs read like App Store items with a clear price button.

FIRST VIEWPORT: Feed: a row of online creators (story rings) across the top of a ~36rem centred column; under it the first post edge-to-edge at full column width, author line above, a glass pack bar overlaid on the bottom of the media with title and a lilac price button; translucent rail on the left and no side panel, so the online row is the only list of creators (a side list repeated it). Profile: a full-width hero lit by the creator's colour, large avatar, name, handle, bio, stats, Follow/Message; a segmented control below.

FORM: canon (the standing exit, chosen by the user in round 2) · seed:b137d8d75c167796

SIGNATURE: ambient artwork glow behind media; glass pack bar on the media.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
