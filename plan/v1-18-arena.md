# Part 18 – Arena (dragon vs. sea monster)

**Goal:** a separate Arena where the child's dragon fights a wild sea monster. Every task is a spell to break by typing the word right. It trains the school's current spelling list and the patterns the lands don't cover (ß, double consonants, ck/tz, ng/nk, ch/chr), plus au/ei/eu and ie. Decided with the user 2026-11-29.

← [Back to plan](../PLAN.md)

## Decisions (2026-11-29)

- **Opponent:** wild sea-monster bosses, never the child's own dragons. One monster for the prototype; more after the child has tried it.
- **Placement:** separate **Arena** button on Home, shown once the first dragon has hatched. Not a land: it opens nothing and uses up no growth step.
- **Same rules as every round:** 3 / 2 / 1 crystals per item, +10 per round, no timer, nothing taken away. The child's dragon has no HP. A wrong try = the monster blocks + the usual hint. Monster HP = items in the round, −1 per finished item, so it always loses on the last item. First-try answers are critical hits (looks only).
- **Trophy** per beaten monster (`Profile.trophies`, display only), on the Collection shelf.
- **Formats (fight only, all end in typing the word):**
  1. **Fehlerzauber:** the monster casts the word spelled wrong (the child's own stored wrong answer if there is one, otherwise a made mistake that fits the word's pattern); the child types it right.
  2. **Zauberspruch:** mini dictation, the word is only heard; the child types it.
  3. **Satzfalle:** a short sentence (our own) hides one wrong word; the child taps it, then types it right. The trap sentence is not read aloud.
- **Words:** an Arena pool from the parent's school list (2026-11-29), cleaned: Fisch, Löffel, Mücke fixed; grüßen lowercase; "Flaß" became Floß **and** Fluss; the name Christina dropped (no personal names in the bundle); duplicates once. Lands keep their own words.
- **Motion:** no full fight videos (a film can't react to the answer; clips multiply; size). The monster gets 3 sprite loops (idle, hit, flee) made like the wing beats; the child's dragon uses its wing-beat sheet and a CSS lunge; breath, blast, crit burst and shield flash are drawn in SVG/CSS. Reduced motion: stills.

## Tasks

### Docs
- [x] This file, Part 18 in PLAN.md, PRODUCT.md (Arena, formats, word pool).

### Engine and content
- [x] `ExerciseType` gets `fehler`, `diktat`, `satz` (`ArenaType`; lands are `LandType`, so `nextLand` and `lastLand` stay lands).
- [x] `src/content/arena-words.ts`: the pool (95 words), each word with its spelling pattern; items built from it (`fehler:<word>`, `diktat:<word>`, `satz:<word>` once it has a sentence).
- [x] `misspell(word, pattern)` (`engine/spell.ts`; skips a mistake that makes a real word, e.g. Klinke → Klincke, not Klinge): one mistake in the pattern's place (ß→s, double→single, ck→k, tz→z, nk↔ng, ch→k/sch, ie→i, ä/ö/ü→a/o/u, au/ei/eu swapped).
- [x] `pickRound` takes several types; Fehlerzauber prefers words with a stored wrong answer (`engine/arena.ts › pickArena`: land words the child got wrong become spells with the child's own wrong answer, tag `own-mistake` first).
- [x] Fight state: HP, hits (crit / hit / small from the attempt), block (in `engine/arena.ts`).
- [x] `endRound(p, land?)` (Arena keeps `lastLand`), `beatMonster(p, id)`, `arenaOpen(p)`, `finishArena` in game.tsx. Monster data in `content/monsters.ts` (Tintenkrake).
- [x] Pattern rule lines (`SPELL_RULE`), instructions and default hints in `strings.ts`.
- [x] Arena screen lines (intro, block, win, trophy) in `strings.ts`.

### Screens (via `/impeccable`)
- [x] `/impeccable shape` of the Arena (2026-11-29: strip + attack moment; Arena chamber at the end of the path; ink-dark giant octopus): intro, the fight strip on the task screen (slim: Part 7 kept dragons off task screens), the hit and block moments, the monster fleeing, trophy in the summary and the Collection.
- [x] `Arena.tsx`, `RoundPlayer` `bar` + `onWrong` hooks, the Fehlerzauber spell in `ex/Typed.tsx` (a branch, not a new view: it is a typed task).
- [x] Arena chamber on Home, route `#/arena`, previews `#/arena-intro`, `#/arena-kampf`, `#/arena-sieg`, `#/arena-pokal`.
- [x] Trophy shelf in the Collection (name and power under each beaten monster; no separate card).

### Art, sound, voice (ask before spending)
- [x] Monster still (`npm run images -- gen boss`, $0.10) and, asked for by the user ("as animated as possible in reasonable budget"), 18 clips: the monster's idle, hit and flee plus an attack lunge for every dragon (`npm run flap -- arena gen|build`, about $3.80). Sprites 4.0 MB in `public/img/arena`.
- [x] sfx `blast`, `flee`, `rise` (58 credits). A block keeps only the hint's blub (DESIGN: no harsher sound for a mistake); a critical hit adds the roar.
- [ ] `npm run audio`: new pool words (4 voices), Arena lines and rules (Knurps, 3 tones).
- [x] ASSETS.md entries (Gemini video commercial use still unconfirmed).

### Child tries it
- [ ] Parent reads the German texts; child plays the Arena on the iPad.

### Fixed on the way
- [x] `npm run images -- build` dropped the wing-beat entries from `image-sources.json`; it keeps them now.

### Later formats
- [x] Zauberspruch (built 2026-11-29 on the user's ask, before the child's first try): a branch of `ex/Typed.tsx`, the big speaker on the ink blot; second hint shows the first third of the word.
- [x] Satzfalle: 95 sentences written by us (`SENTENCES` in `content/arena-words.ts`), `ex/Satzfalle.tsx` (tap the wrong word, then type it). Rounds mix all three formats, one item per word.
- [ ] Parent reads the 95 sentences.
- [x] Fehlerzauber shows the word's picture over the spell (user's ask, 2026-11-29: a misspelling alone could be read as another word). 48 new word pictures (`ARENA_PICTURES`, gpt-image-1-mini, ~$1); 20 words reuse land pictures; 22 words have none on purpose (`ARENA_NO_PICTURE`: verbs, days, feelings, people, or a picture that reads as another word) and are read aloud when the task opens. The child's own land mistakes show the matching picture (a plural shows many).
- [ ] `/impeccable critique` + polish; more monsters.

## Done when
The child can open the Arena after the first hatch, beat the monster with Fehlerzauber spells from the school list, gets the same crystals as a normal round and a trophy in the Collection, and no land or reward rule changed (existing rewards tests unchanged and green).
