# Part 17 – Reading grotto "Flaschenpost"

**Goal:** a land that trains reading whole sentences, mirroring the Klasse 2 "Sätze lesen" test format. Asked for by the user 2026-11-29 with a school reading test as the model (format only; sentences, names and pictures are our own).

← [Back to plan](../PLAN.md)

## Decisions (user, 2026-11-29)

- Both school formats, mixed in one land:
  - **Ende finden** (as "Lies und verbinde"): a picture and the start of a sentence; the child taps the one of three endings that fits the picture.
  - **Wort wählen** (as "Streiche das falsche Wort durch"): a sentence with a gap and two look-alike words (Maus / Haus); the child taps the one that fits. The other is struck through.
- Tap only: it is a reading task, not spelling. No typing.
- **Open from the start** on every profile (like Walbucht, Part 16: `ALWAYS_OPEN`, outside the unlock order, no migration needed). Growth order of the other lands is unchanged.
- Full grotto: own land dragon, cave mouth, background, sentence pictures, voice clips. Ask before spending.

## Tasks

### Engine and content
- [x] `ExerciseType` + `LANDS`: `lesen` (Flaschenpost, "Sätze lesen"). `Item.options`: the choices shown (the answer is one of them).
- [x] Open from the start: `lesen` in `ALWAYS_OPEN` (merged with Walbucht's mechanism; the first draft's start lands + migration were dropped before release).
- [x] Land dragon `flasche` (Krakendrache), after `perle` in the roster (land order) (16 dragons with Walbucht's). Cool, not cute.
- [x] Strings: instructions for both formats, default hint, spoken lines.
- [x] Seed: 80 Wort-wählen sentences (look-alike pairs, only one makes sense) and 20 Ende-finden items with a picture. Built around the child's school word list (parent, 2026-11-29) plus our own words, so rounds don't repeat. Our own sentences.
- [x] Seed tests: answer is among the options, one gap, every Ende-finden item has a picture prompt.

### Screen (via `/impeccable`)
- [x] `Read.tsx`: both formats; wrong pick → nudge + hint (two options: the right one is pointed out at once); right → the word or ending moves into the sentence, gold; the full sentence is read aloud.
- [x] Route `#/lesen`, Home path with the new mouth.

### Art and sound
- [x] Prompts: cave mouth, land background, dragon looks, Ende-finden pictures. Generate after the user OKs the spend.
- [x] Voice clips for new lines and full sentences. After the user OKs the spend.

### Docs and check
- [x] PRODUCT.md (eight exercise types, start lands, roster), DESIGN.md (reading screen).
- [x] Check: `npm run build`, vitest, WebKit walk at iPad portrait (820×1180) and iPhone (390×844) through both formats; iPad landscape (1180×820) and the Home path too.
- [ ] On the iPad: the child plays the land.

Notes (2026-11-29): art ~$1.90 (20 sentence pictures, Krakendrache set, egg, cave, land, wing-beat clip $0.21); 421 voice clips, 4,453 ElevenLabs credits. Word list typos read as Fisch, Löffel, Mücke, Floß; the name in the list is left out.

## Done when

Flaschenpost is open from the start, playable offline on the iPad with art and voice, both formats mixed, and a wrong pick gets a hint, never a penalty.
