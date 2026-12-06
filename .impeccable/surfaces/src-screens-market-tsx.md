---
version: 1
slug: "src-screens-market-tsx"
primary_target: "src/screens/Market.tsx"
related_targets: ["src/index.css"]
---

# Surface brief – Drachenmarkt (Oma Gischt's EDEKA)

Mode: Experience (the child is inside the game). Platform: installed PWA, iPad portrait/landscape, iPhone portrait; touch only.
Audience: one Klasse 2 child (early reader), dragons and sea creatures, turquoise and gold; cool, never cute.
Job: turn earned crystals into armor for grown dragons, things for the hoard chamber, and breath powers; see what costs what; save up for the next armor step.
Constraints: German child-facing copy, short; the child's name only from the profile; huge targets; no pressure (no countdowns, sale, flashing); offline; one gold button per screen; gelb/grün/blau reserved.

## Direction contract

THESIS: Spending is a visit to a funny old smith in a cluttered nook of the grotto, not a store grid. Oma Gischt is alive (idle loop, laughs, forges), the goods sit on carved rock ledges like the collection niches, and buying is a deliberate hand-over. Refuses the app-store default: price-tag card grid, "sale" ribbons, currency packs, timers.

OWN-WORLD: The Drachenhort world unchanged: the market's painted inner wall (shelves of jars, nets, a forge glow below), dark at the top, gold light from below. Goods on rock-3 niche ledges with the niche hollow; prices as a gem plus a number on a small sea-glass plaque; owned things wear a gold rim. Her shop sign: our own drawn E plaque in gold on dark teal (EDEKA family joke), never the real logo or its colors.

STORY: The child opens the market from Home (counter or the chamber), Oma Gischt greets him by name, he picks a shelf, taps a thing, sees price against his crystals, buys with the gold button, watches the crystals fly and Oma laugh or hand it over, and finds the thing on Home or his dragon's card.

FIRST VIEWPORT (revised 2026-12-06 after the parent's look: goods lead): slim top bar (back, the shop sign, the wallet at right); a compact strip with Oma Gischt (about 10rem tall, animated) and her speech plaque; slim pill tabs (picture + word; words only on phones); the shelf fills the rest and scrolls (several rows on iPad portrait). The buy sheet is a bottom layer under Oma's strip with title, speaker, ✕ and the gold button inside it. iPad landscape: the top bar spans both panes, Oma's pane left, tabs and shelf right. Normal-size type and targets. The wall is dimmed and softly blurred behind everything; Oma stands on a warm light pool; the shelf is one panel with folder tabs joined to it; unaffordable tiles show "noch N".

FORM: seed: none (pinned) – the layout was pinned in /impeccable shape and confirmed by the user ("Yes, build it"): "Oma Gischt with her speech plaque on top, the wallet plaque, then 3 big shelf tabs (picture + word: Rüstung, Hort, Kräfte), one shelf at a time".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Signature interaction: buying. The crystals leave the wallet one by one and arc into the thing; Oma Gischt laughs (lair, powers) or hands it over (armor), and an armor step ends in the reveal: the plain dragon, gold light from below, the armored picture settles with a roar.

## Unresolved
- Her voice: an ElevenLabs library voice the parent picks; until then her lines use the device voice fallback.
