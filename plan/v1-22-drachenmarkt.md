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
- [ ] Child-facing names in `strings.ts` (with the screens; independent AI review of the German).
- [x] `src/engine/market.ts`: `earned`, `canBuy` / `buy`, `canBuyArmor` / `buyArmor` (grown, next step, art exists), `wearArmor`, `place` (lair spot), `setBreath`. Pure functions, like `rewards.ts`.
- [x] Home pile sized by `earned`, not `crystals`.
- [x] `merge.ts`: lead by `earned`, join `owned`, max armor step per dragon. Tests.
- [x] Tests: buying never touches `goalCrystals`, dragons or lands; can't buy without enough crystals, twice, or out of order; armor only for grown dragons with art; the existing rewards tests unchanged.

### Art (ask before spending)
- [x] `scripts/gen-images.ts`: drop `input_fidelity` (flare rejects it, so every ref-based job failed). Add groups `armor` (`<dragon>-step<n>`, from the dragon reference, flare) and `lair` (items).
- [x] Prompts in `picture-prompts.ts` (armor steps, lair items, the Christmas tree). Review batch of 2026-12-06 reused from `art-raw/` (Perle's 4 steps, 8 lair items).
- [x] Picks, `npm run images -- build`, ASSETS.md, `images.test.ts` (armor art only for the dragons that have it).
- [ ] Armor for the child's grown dragons (ask the parent which they are; ~$0.30 each).

### Screens (via `/impeccable shape` first)
- [ ] The market in the grotto: entry from Home, three shelves (Rüstung, Hort, Kräfte), wallet, prices, "can't afford yet" kept kind.
- [ ] Armor on the dragon's card (buy the next step, wear / take off) and the awake armored dragon on Home (hop + roar on tap).
- [ ] Lair spots on the Home stage (iPad portrait/landscape, iPhone), swapping owned items.
- [ ] Powers: breath on tap on Home, in the Arena attack, the flight trail.
- [ ] Voice clips for new lines and item names (`npm run audio`, ask before spending).

## Done when

The child can buy an armor step for a grown dragon, a thing for the hoard chamber and a power with crystals he earned, sees them on Home and on the card, the shown crystals drop by the price while the egg, the growing dragon, the lands and the pile stay as they were, and the existing reward tests stay unchanged and green.
