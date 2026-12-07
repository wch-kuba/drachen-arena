# Part 22 – Drachenmarkt (spend crystals)

**Goal:** crystals finally buy something. The child spends the crystals shown on Home in a market in the grotto: armor upgrades for grown dragons, things for the hoard chamber, and dragon powers. The egg, growth, lands and the Arena keep their pace; the market only spends. Decided with the user 2026-12-06.

← [Back to plan](../PLAN.md)

## Why

Crystals only added up: Home showed the total and the pile grew with it, while feeding the egg or dragon ran on its own counter (`goalCrystals`). So crystals bought nothing, and once all 16 dragons are grown they would mean nothing at all. This reverses Part 6b's "no shop" (rejected then because it spends crystals).

## Decisions (user, 2026-12-06)

- **Pay from the crystals shown.** Buying lowers `crystals` and adds to `spent`. The goal (`goalCrystals`), dragons, lands and Arena are untouched. Everything ever earned (`crystals + spent`, plus `lost` once Part 21 is in) only goes up: the hoard pile and the sync use that, so the pile never shrinks when the child buys.
- **Armor upgrades, not accessories.** 4 steps per dragon, sea theme, each step replaces the last (no combinations):
  1. Muschelpanzer
  2. Wrack-Bronze
  3. Kristallrüstung
  4. Goldene Hortrüstung (crown helmet, cape)
- **Armor rules:**
  - Only **grown** dragons can wear armor.
  - Bought **per dragon**, in order (a step needs the one before).
  - A dragon wearing armor is **never shown asleep**: Home shows it awake (grown idle with the armor), and a tap makes it hop and roar instead of switching to the happy pose. The child can take the armor off; then it sleeps again.
- **Armor art is made when a dragon grows:** all 4 steps for that dragon (~$0.30), then a deploy. A step can't be bought before its picture exists; the market says the smith is still working on it.
- **Hoard chamber (lair):** things with fixed spots in the Home grotto. The child puts one owned item per spot and can swap. One picture each, works with every dragon. Includes a **Christmas tree** (user's ask).
- **Drachenkräfte** (code only, no generated art): breath on tap (fire, ice, lightning, bubbles), glowing eyes, aura, a trail in the flight; the breath also shows in the Arena attack. Looks only, never a rule.
- **Guardrails:** no mystery boxes or random loot, no limited or rotating offers, no hints or skips for sale, no eggs for crystals, no selling back. A fixed catalog, every price shown, everything reachable.
- **EDEKA (user, 2026-12-06):** the market is Oma Gischt's EDEKA. Later the same day the parent asked for it "in the background, not as a logo in UI" and "more original EDEKA-like": the sign is now painted into her shop wall as her homemade version of the supermarket sign (blue board, yellow letters, the yellow E square), and the UI sign is gone. Originally (a family joke; the user: "personal use app, it will never be published"). The sign is our own drawing in world colors, a big E in a gold plaque that only winks at the real one (their yellow and blue are the reserved legend colors anyway), spelled out as Eisen · Drachenrüstungen · Edelsteine · Kram · Allerlei. One string and one drawn sign: rename both before any release, see CLAUDE.md › commercialization.
- **The child's name** comes from the profile (`childName`) in Oma Gischt's lines; never in code or in a voice clip (clips are made at build time).
- **Not chosen:** accessories that combine (a crown laid over the picture looked pasted on; flare can't make clean layers; Gemini can, but it cost more than the user wanted). Kept in `art-raw/worn*` for reference.

## Prices (first proposal, tune after the child plays)

A round brings about 30–40 crystals.

| What | Price |
|---|---|
| Armor step 1 / 2 / 3 / 4 (per dragon) | 150 / 300 / 500 / 800 |
| Hoard chamber item | 60–150 |
| Power | 150–250 |

## Depends on / affects

- **Part 21 (PR #33, quiz penalty, not merged yet):** it takes crystals from `crystals` and the goal. With the market, the shown crystals can be lower than the goal. Rule: a penalty takes up to 2 from the goal as Part 21 says, and from the shown crystals only down to 0, never into debt. `lost` counts what was taken from the shown crystals. Whichever of the two merges second adds this to `takeCrystals` and a test.
- **Part 20 (sync, merged):**
  - `mergeSnapshots` leads by `crystals + spent + lost` (everything ever earned), not `crystals`, or a purchase would make that copy lose.
  - Owned items are joined, armor keeps the higher step per dragon, lair spots and the active breath come from the leading copy.
  - Purchases made apart on two devices are all kept, and only the leader's `spent` counts (rare with one child; nothing is lost).
- **Filament panel:** shows `crystals` (now the shown crystals). Fine as is; optionally show `spent` later.
- **Bundle:** `public/img` is 21+ MB. Armor adds 4 × ~45 KB per grown dragon, lair ~40 KB per item.

## Tasks

### Docs
- [x] This file, PLAN.md, PRODUCT.md › Rewards (shop decision, "nothing is ever taken away" reworded), 6b note "reversed".

### Engine and content
- [x] `Profile`: optional `spent`, `owned` (lair items, powers), `armor` (per dragon: step bought, worn or not), `lair` (spot → item), `breath` (active power). No storage migration (all optional).
- [x] `src/content/market.ts`: lair items (spot, price), powers (price), `ARMOR_PRICES`.
- [x] Child-facing names and lines in `strings.ts` (`MARKET`), checked by an independent AI German review (2026-12-06).
- [x] `src/engine/market.ts`: `earned`, `canBuy` / `buy`, `canBuyArmor` / `buyArmor` (grown, next step, art exists), `wearArmor`, `place` (lair spot), `setBreath`. Pure functions, like `rewards.ts`.
- [x] Home pile sized by `earned`, not `crystals`.
- [x] `merge.ts`: lead by `earned`, join `owned`, max armor step per dragon. Tests.
- [x] Tests: buying never touches `goalCrystals`, dragons or lands; can't buy without enough crystals, twice, or out of order; armor only for grown dragons with art; the existing rewards tests unchanged.

### Art (ask before spending)
- [x] `scripts/gen-images.ts`: drop `input_fidelity` (flare rejects it, so every ref-based job failed). Add groups `armor` (`<dragon>-step<n>`, from the dragon reference, flare) and `lair` (items).
- [x] Prompts in `picture-prompts.ts` (armor steps, lair items, the Christmas tree). Review batch of 2026-12-06 reused from `art-raw/` (Perle's 4 steps, 8 lair items).
- [x] Picks, `npm run images -- build`, ASSETS.md, `images.test.ts` (armor art only for the dragons that have it).
- [ ] Armor for the child's grown dragons (ask the parent which they are; ~$0.30 each).

### Design brief (`/impeccable shape`, confirmed by the user 2026-12-06)

- **Who and why:** the child, inside the game (Experience). After rounds he turns crystals into something he can see: an armored dragon and a cozier hoard chamber. Success: he comes back to save for the next armor step.
- **Market:** a cluttered treasure nook, the last chamber on the grotto path (after the Arena). Tapping the crystal counter on Home also opens it, and a grown dragon's card links to its armor. Inside the Drachenhort world, no new look.
- **Oma Gischt** (user's choice of name and character: "old funny lady, weird") keeps the market and forges the armor herself.
  - Look: wild white hair with seaweed, round sea-glass spectacles, a shawl of fishing net with shells, a smith's hammer.
  - One generated picture plus a laughing pose; her lines sit in a speech plaque.
  - **Her own voice** from the ElevenLabs library, picked by the parent.
- **Layout:** Oma Gischt with her speech plaque on top, the wallet plaque, then 3 big shelf tabs (picture + word: Rüstung, Hort, Kräfte), one shelf at a time. **Replaced 2026-12-06 after the parent tried it** ("a lot is covered by buttons, a lot of space is wasted, the product list is almost invisible"): three steps, one job each: the shop front (her nook in full, Oma big, the EDEKA sign, one gold "Einkaufen"), the categories, the goods; normal-size UI (the child is 6–7).
  - **Rüstung:** one row per grown dragon: a small picture, its name, and 4 step slots (bought = gold, next = its price, later = outline).
  - **Hort:** items grouped by spot.
  - **Kräfte:** 4 breaths, each with a free preview before buying.
- **Buying:** a tap raises a sheet: big picture, name with read-aloud, price against wallet, gold "Kaufen". Crystals fly from the counter to the thing. Owned: "Aufstellen" / "Benutzen".
- **Armor reveal:** the focal moment, like growing: the plain dragon, gold light from below, the armored picture settles in, a roar.
- **Kind states:**
  - "Noch 40 Kristalle" with the gold button disabled.
  - No grown dragon: "Erst muss ein Drache groß werden" over a dragon outline.
  - Art not made yet: the step under a cloth, "Das schmiede ich noch".
  - All 4 steps bought: "Mehr hab ich nicht!".
  - Never countdowns, "sale", flashing or pressure.
- **Hort-Wächter (user's choice):** the child picks one grown dragon as the guard.
  - It stands awake beside the hoard on its **bed** (left), armored if it has armor.
  - The pile keeps the goal (the egg, or the young dragon being fed). While an egg fills, the guard replaces the sleeping newest dragon beside it.
  - A tap on the guard: hop, roar and its breath power.
  - Default guard: the newest grown dragon.
- **Lair spots on Home:** the bed is the guard's place (left), the wall item on the rock upper left, the light on the floor right, the tall floor item (tree, throne, skull) back right. All scale with the hoard scene. iPad landscape needs a bigger stage than today.
- **Card:** a grown dragon's front shows its armor. "Fliegen!" stays the gold button. "Rüstung anziehen / ablegen" and "Als Wächter wählen" are quiet text actions.
- **Powers** in world colors:
  - fire: gold flame;
  - ice: turquoise crystals;
  - lightning: gold-300 bolts;
  - bubbles: the existing rings.

  The breath starts at a mouth point set once per dragon's grown idle picture (16 values).
- **Later step:** breath in the Arena attack and the flight trail. Arena and flight sprites stay without armor.

### Screens (build from the brief, via `/impeccable`)
- [x] Oma Gischt and the market chamber (user: "you can spend $4 for her, make it cool, can be more videos"; ~$1.70 spent): stills `oma/oma` (v1 of 3), `oma/oma-laugh`, `oma/oma-forge`; the inner wall `market/portrait`, `market/landscape`; the path entrance `cave/market`; 5 clips cut into sheets with one shared crop box (`npm run flap -- arena gen|build`): `oma-idle` (loop), `oma-laugh`, `oma-forge` (loop), `oma-give`, `oma-notyet`.
- [x] The market screen: chamber, Oma Gischt + speech plaque, wallet, 3 shelves, buy sheet, kind states, flying crystals. Route + chamber on the path + counter tap. Built 2026-12-06 (`screens/Market.tsx`, previews `#/markt-ruestung`, `#/markt-hort`, `#/markt-kraefte`, `#/markt-leer`); WebKit walk on iPad and iPhone: buy, reveal, forging, too few, breath previews. The grotto path now bends once per stop (lands, Arenas, market).
- [x] Armor on the dragon's card (front shows it; wear / take off; "Als Wächter wählen") and the armor reveal. The reveal plays in the market's buy sheet; the collection niches show the armor too (preview `#/karte-ruestung`).
- [x] Hort-Wächter on Home (awake, armored, on its bed; hop + roar + breath on tap) and the lair spots (iPad portrait/landscape, iPhone). Built 2026-12-06 (preview `#/grotte-hort`). Changed while building: the guard stands on the **right** of the pile, facing the hoard (a dragon facing right is mirrored), so its breath sweeps over the gold instead of off the screen; the light and the tall floor thing stand on the left, the wall thing hangs behind the guard. The wide scene drops the empty band above the pile, so it renders bigger (most in iPad landscape).
- [x] Powers: breath on tap on Home (the guard) and the free preview in the market; mouth points per dragon in `content/mouths.ts`.
- [ ] Powers in the Arena attack and the flight trail.
- [x] Oma Gischt's voice (parent picks it in ElevenLabs), her lines and the item names as clips (`npm run audio`, ask before spending). Voice: **Elinor – The Gruff Aunt** (picked by the user from four German library previews, 2026-12-06), her 10 lines in two moods (playfully, gruffly); the 17 item names by the narrator. 71 clips. Her lines were checked by an independent German review first (singular in the price label, "Das schmiede ich noch! Komm bald wieder.", the all-done line names the dragon, "Noch nicht genug Kristalle. Bald gehört es dir!" instead of "Spar noch …").

## Done when

The child can buy an armor step for a grown dragon, a thing for the hoard chamber and a power with crystals he earned, sees them on Home and on the card, the shown crystals drop by the price while the egg, the growing dragon, the lands and the pile stay as they were, and the existing reward tests stay unchanged and green.
