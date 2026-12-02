# Part 19 – Fangzahn and the big fight

**Goal:** a second, independent Arena boss on the parent's school list, open from the very first start, and a much bigger fight show for both bosses. Asked for by the user on 2026-12-02.

← [Back to plan](../PLAN.md)

## Decisions (2026-12-02)

- **Boss:** Fangzahn, a giant deep-sea anglerfish. Its own chamber on Home ("Tiefsee-Arena"), not a second stage of the Tintenkrake. Its own trophy.
- **Open from the start.** Before the first hatch the child's egg (the one being filled) fights: it glows and fires light. Once a dragon has hatched, the dragon fights, as in the Tintenkrake's Arena.
- **One format, Hördiktat** (`hoeren`): the word is read aloud and its picture glows in Fangzahn's lure; the child types it on one free line. **No letter cells and nothing that shows the word's length.** No rule hint: each wrong try shows one more letter of the word (gold ghost letters to type over), until the whole word is there to copy. Crystals as always (3 / 2 / 1).
- **Words:** only the school list of 2026-12-02 (90 words): typos fixed (Fisch, Löffel, Mücke, grüßen; "Flaß" → Floß), duplicates once. **Christina stays** (parent's decision: it is on the school list as a Ch word); this overrides Part 18's "no personal names in the bundle" for this one word. No Fluss. Words without a fitting picture (verbs, days, Christina, …: `ARENA_NO_PICTURE`) are heard only; the bulb then holds the speaker.
- **Spectacle for both bosses:** every hit flares and shakes the grotto; two **damage stages** (after a third and two thirds of the hits) each break with a blow-up (shards, flash, big shake, "Das hat gesessen!" / "Gleich ist es geschafft!"), and the monster then looks hurt (hurt loop, smoke, burnt-in gold cracks, embers, one armor plate less on the strip); the **last hit** is a chain of three blasts with flashes ("Super-Treffer!"), then the flee.
- **A miss:** the monster gloats: it rears up in the top half in its laugh clip, its eyes' light swells, laugh bubbles, a shield clang and a villain laugh (three takes, pitched per monster). **No mocking words.** The task below keeps its calm, kind hint. This changes DESIGN's "no harsh sound for a mistake" for the Arena only (user's ask).
- **Art:** the OpenAI key lost its image models on 2026-12-02, so Fangzahn's still was made with Gemini 3 Pro Image (style reference: the Tintenkrake). Spend: still ~$0.40, 7 clips ~$1.50, sfx 105 credits, voice clips 31.

## Tasks

- [x] This file, Part 19 in PLAN.md, PRODUCT.md, DESIGN.md, ASSETS.md.
- [x] `hoeren` type, Fangzahn's pool (`FANGZAHN_WORDS`, 90 words), items `hoeren:<word>`.
- [x] Monsters carry their formats, "open from start" and laugh pitch (`content/monsters.ts`); their lines in `MONSTER_LINES` (`strings.ts`).
- [x] `pickFor`, `stageOf`, `stageMarks` in `engine/arena.ts`; `arenaOpen(p, fromStart)`. Tests.
- [x] `/impeccable shape` (2026-12-02): lure with the picture, free line, egg fighter, damage stages, gloat, finale.
- [x] Hördiktat in `ex/Typed.tsx` (Lure, FreeLine; one more letter per wrong try).
- [x] `Arena.tsx` for any monster: egg fighter, damage, stage blow-ups, finale, gloat.
- [x] Home: one chamber per monster; route `#/tiefsee`; previews `#/tiefsee-intro`, `#/tiefsee-ei`, `#/tiefsee-kampf`, `#/tiefsee-kampf-ei`, `#/tiefsee-sieg`. Trophy shelf also before the first dragon once a trophy is won.
- [x] Art: Fangzahn still (Gemini), clips idle, hit, flee, laugh, hurt; laugh and hurt for the Tintenkrake. Sfx laugh1–3, boom, mega, clang. Voice clips for the new lines and Christina.
- [x] `gpt-image-1.5` and `gpt-image-1-mini` are retired (2026-12-02): `scripts/gen-images.ts` now uses `gpt-image-2.6-flare` for every OpenAI job (transparent background checked). Fangzahn's still stays Gemini (user's choice).
- [x] Picture check of Fangzahn's 90 words (user's ask, 2026-12-02): 67 had a picture, 8 more made (Reise, Sommer, Essen, Chaos, singen, winken, Klasse, Mutter; ~$0.82), so 75 now. 15 stay without one on purpose (`ARENA_NO_PICTURE`: lieben, liegen, grüßen, bitten, bringen, Dienstag, April, Spaß, Dank, Tochter, Enkel, Chlor, Klinge, Wange, Christina); the child hears them. The Tintenkrake's tasks show the 8 new pictures too. `images build` now keeps the recorded model of unchanged pictures.
- [x] A picture for every word (user's ask, 2026-12-02): the last 15 made too (~$1.50); `ARENA_NO_PICTURE` became `ARENA_SAY_ALOUD` (Fehlerzauber still reads those 15 aloud). Test: every Fehlerzauber and Hördiktat task has a picture.
- [x] `/impeccable animate` (user's feedback 2026-12-02: monster looked frozen, wanted more attacks and bigger effects): the monster swims on top of its clip and sinks when hurt, bigger strip monster on iPad; four attacks in turn (fire, lightning, crystal, star) with volleys for a first-try streak; finale of five blasts; the prize (treasure fountain and rising cup) on the win; reduced-motion end states.
- [ ] Parent listens to the laughs and the blow-ups once (too scary? too loud?).
- [ ] Child plays Fangzahn on the iPad.

## Done when
From a fresh profile the child can open the Tiefsee-Arena, fight Fangzahn with the egg, hear each word and see its picture, type it on a free line with no length hint, get one more letter per wrong try, and win a trophy; both bosses show damage stages, blow-ups and a gloat on a miss; no reward rule changed (rewards tests unchanged and green).
