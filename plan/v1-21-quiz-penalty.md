# Part 21 – Raten kostet Kristalle

**Goal:** guessing in the quizzes no longer pays. The parent saw the child tapping answers at random to collect crystals: a wrong option was greyed out, the last one was pointed out, and every item paid at least 1 crystal, so random tapping earned about 10× more crystals per minute than real work.

← [Back to plan](../PLAN.md)

## Decisions (user, 2026-12-06)

- **Quizzes:** Laute (buttons and sentence coloring), Kurz oder lang, Austernbank's pearl step, Walbucht, Flaschenpost, Satzfalle (Arena). Typed tasks stay penalty-free.
- **Every wrong tap costs 2 crystals** (`QUIZ_PENALTY`). In sentence coloring, every wrong *Fertig* check counts as one wrong tap.
- **A quiz item pays only when right on the first try** (3), otherwise 0. Random guessing on 3 buttons now averages −1 per item; knowing pays +3.
- **Two-step items** (Austernbank, Satzfalle): the wrong tap costs 2, then typing the word right still pays 2 or 1.
- **Floor:** a penalty only drains the current goal, down to empty. A ready egg, a growth step and open lands are never undone. A full goal that is still waiting for the end of the round can drop back below 100 (no step was taken yet).
- **Shown explicitly:** at the moment of loss (a big "−2", crystals flying out, a sound, the narrator says it) and on the round summary ("−… verloren"). Not chosen: a warning before answering, a one-time intro card.

## Tasks

### Engine
- [x] `attempt.ts`: `QUIZ` (laute, kurzlang, gross, lesen) and `TWO_STEP` (umlaut, satz); `crystalsFor(a, item)` pays a quiz 3 or 0, everything else 3 / 2 / 1.
- [x] `round.ts`: `answer()` returns `charged` for a wrong tap in a quiz ("almost" is never charged); the round counts `lost` (`chargeLoss`) for the summary.
- [x] `rewards.ts`: `QUIZ_PENALTY = 2`, `takeCrystals(p, n)` takes from `crystals` and `goalCrystals`, never below an empty goal, and counts `Profile.lost`. `game.tsx`: `loseCrystals(n)` saves at once and returns what was taken.
- [x] Tests: quiz pays 3 / 0, typed still 3 / 2 / 1, two-step 2 after a wrong tap, `charged` only for quiz taps, `takeCrystals` floor and no undone step, full goal minus a penalty takes no step.

### Screens (via `/impeccable`)
- [x] `RoundPlayer` charges each wrong quiz tap (`charged`, and every `miss` of a two-step item) through `onLoss`, and plays the loss moment: a big coral "−2", crystals flying out, sfx `lose`, the narrator line. With nothing left to take, the line without a number. Works with the gem track and the Arena's fight bar; reduced motion keeps the number and the line.
- [x] The loss line and the existing hint show together (the hint still teaches).
- [x] Session and Arena pass `loseCrystals` and the round's `lost`; the round summary shows "−… verloren" under the crystals won.
- [x] Header comments of the quiz views no longer say "never a penalty".

### Words, sound, voice
- [x] Child-facing lines in `strings.ts` (loss line for 2 and for 1 crystal, nothing left, summary line), registered in `spokenRoles`. German checked by an independent AI review (the parent doesn't read German): "nothing left" became "Lies genau, sonst kostet es Kristalle." so it reads as a warning, not a loss.
- [x] Sfx `lose` (`npm run sfx -- lose`): clear, not harsh. Made 2026-12-06 (12 credits), recorded in ASSETS.md.
- [x] Narrator clips (`npm run audio`): the 3 lines × 3 Knurps tones, 9 clips, made 2026-12-06.

### Docs and check
- [x] PRODUCT.md (rewards rules, principle 3), PLAN.md, v1-06-rewards.md pointer.
- [x] DESIGN.md: the loss moment and the summary line.
- [ ] Check: `npm run build`, vitest (103) ✓; WebKit walk ✓ except the two items marked below at iPad portrait (820×1180) and iPhone (390×844): Laute wrong taps ✓, Austernbank wrong pearl ✓ (the +2 after typing is covered by engine tests, not walked), Walbucht full round with summary "−12 Kristalle verloren" and crystals matching (240 − 12 + 12 + 10 = 250) ✓, Flaschenpost ✓, sentence wrong *Fertig* (chip on the button) ✓, Arena Satzfalle with the fight bar (chip above the word) ✓, empty goal on iPhone ✓, reduced motion ✓, a typed land not walked (engine test: no charge). Sound and voice wait for the clips.
- [ ] On the iPad: the child plays a quiz round; the parent confirms the loss was clear.

## Depends on / affects

- **Backend sync (Part 20, in progress):** its merge picks the copy with more `crystals` as the leader. Crystals can now go down, so a stale copy would undo a penalty. The leader should compare `crystals + (lost ?? 0)` (all crystals ever earned), which only goes up.

## Done when

On the iPad, a wrong tap in any quiz visibly costs 2 crystals (never undoing an egg, a growth or a land), a quiz item pays only on the first try, the round summary shows what was lost, and typed tasks are unchanged.
