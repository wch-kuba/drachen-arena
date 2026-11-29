# Part 16 – Walbucht (Groß oder klein?)

**Goal:** one more land, open from the start: the child sees a short noun, verb or adjective and decides whether its first letter is big or small. Shaped with `/impeccable shape` and confirmed by the user 2026-11-29.

← [Back to plan](../PLAN.md)

## Decisions (2026-11-29)

- Name **Walbucht** ("Groß oder klein?"): the giant whale and the tiny fish stand for big and small letters.
- Open from the start for new and existing profiles. It does not use up a growth step; the unlock order of the other lands stays as it is.
- Word alone, no picture (verbs and adjectives draw badly); the word is spoken when the task opens.
- Choice only (groß / klein). After the answer the word kind is shown and spoken: "Hund ist ein Nomen. Nomen schreibt man groß."
- Nouns stand without their article (it would give the answer away).
- Full land: cave mouth, land background, voice clips, own dragon (15th in the roster). Ask before spending.

## Tasks

### Engine and content
- [x] `ExerciseType` + `LANDS`: `gross` (Walbucht, "Groß oder klein?"), listed after Strudel.
- [x] Always open: `ALWAYS_OPEN` in rewards.ts; `isUnlocked` is true for it on every profile, `nextLand` never picks it.
- [x] Item field `kind` (Nomen, Verb, Adjektiv); answer is `groß` or `klein`.
- [x] Seed: ~30 short words (1–2 syllables): ~14 nouns, ~8 verbs, ~8 adjectives. No words that are both (essen/Essen). Our own picks.
- [x] New dragon `wal`, the land dragon of Walbucht, after `strudel` in the roster (15 dragons), with its card. Cool, not cute.
- [x] Speech: instruction, hint (der/die/das test), one kind line per word.

### Screen (via `/impeccable`)
- [x] Plaque: the word with its first letter as an empty foam tile, the rest written; the word is spoken on open.
- [x] Two options: a tall capital ("groß") and a small letter ("klein"). Right: the letter arcs from the button into the tile, which turns gold; feedback names the kind and reads it.
- [x] Wrong: nudge, coral hint "Kannst du der, die oder das davor sagen? Dann schreibt man es groß.", the other option gets the gold ring. A wrong try counts for the crystals, never a penalty.
- [x] Route `#/gross` and Home path with eight mouths.

### Art and sound
- [x] Prompts: cave mouth, land background, dragon look (+ poses, egg, flight).
- [x] Generate, review, pick and build the art (`npm run images`). Ask the user before spending.
- [x] Voice clips for every new line and word (`npm run audio`). Ask the user before spending.

### Docs and check
- [x] PRODUCT.md (eight exercise types, always-open land, roster), DESIGN.md (letter step).
- [x] Check: `npm run build`, vitest, WebKit walk at iPad portrait (820×1180) and iPhone (390×844): wrong choice → hint, letter flight, kind line.
- [ ] On the iPad: the child plays the land (after merge and the update prompt).

Notes (2026-11-29): seed has 31 Walbucht words (14 Nomen, 8 Verben, 9 Adjektive), 274 items total. Art: dragon wal v3 (poses v1, egg v1, flight v1 + wing-flap sprite), cave v1, land v1; ~$0.98 of images and video, 1771 ElevenLabs credits. A cave mouth without its picture yet keeps its place on the Home path instead of crashing.

## Done when

Walbucht is open on the child's iPad without a growth step, playable offline with art and voice, and every answer names the word kind.
