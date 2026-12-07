# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

(Installable PWA, used as a home-screen app. **Mainly on an iPad, mostly in portrait** (the child's usual posture, confirmed by the parent 2026-12-06; landscape works too), also on an iPhone (portrait). Touch only. Layout scales with the screen; iPad landscape uses two panes.)

## Stack

Vite + Preact + TypeScript + `vite-plugin-pwa` (service worker precaches everything, so the app works fully offline after first load). Static build hosted on the team's own Laravel Forge server (nginx static site, Let's Encrypt HTTPS, deploy script `npm ci && npm run build`, web root `dist/`). The Forge host was the user's choice; the framework was recommended and not objected to.

## Users

- **Primary: one child in Klasse 2** at a German primary school. Age 6–7 per the parent (2026-12-06), who also said the UI need not be oversized: normal-size type and targets are fine where density helps (the Drachenmarkt). Not a native-level German speller yet. Plays alone, mostly on an iPad (sometimes an iPhone), in short sessions at home. Reads simple German; all child-facing UI is in German.
- **Secondary: the parent.** Adds words, imports lists, checks progress and problem words, keeps the material aligned with what school is covering right now. Uses a separate parent mode inside the same installed app.

## Product Purpose

A small personal learning game, "Drachen-Arena", that drills real Klasse 2 German spelling and grammar inside a dragon-collecting adventure. Success = the child gets the school's Lernzielkontrolle tasks right: identifying Selbstlaute/Umlaute/Zwielaute, forming plurals (incl. umlaut plurals), filling in missing letters, short vs long vowels, and ie-words.

## Positioning

Not a generic quiz or flashcard app. It is built around this child's actual school material and actual mistakes, the child types real German words, and the parent keeps feeding it the current school content.

## Operating Context

Evidence from a graded school test (Lernzielkontrolle 1 – Selbstlaute, Umlaute, Zwielaute, Klett 2021) shows the current gaps:
- Selbstlaute 0/12, Umlaute 0/4, Zwielaute 2/4 when coloring letters in sentences.
- Plurals 0/4: wrote "Hauten, Lausen, Korben, Wanden" for Hüte, Läuse, Körbe, Wände. The child adds -en and misses the vowel change (a→ä, o→ö, u→ü, au→äu).
- ü/ö/i choice 2/4 on the scored items: missed Mütze, Birne, Kirsche, König.
The school test format (color letters in a sentence; complete the plural from a picture; insert the missing letter) should be mirrored so practice transfers.

## Capabilities and Constraints

Nine exercise types (6 and 7 added 2026-11-16, plan/v1-15-plural-grottos.md; 8 and 9 added 2026-11-29, plan/v1-16-walbucht.md, plan/v1-17-reading-grotto.md):
1. **Selbstlaute, Zwielaute, Umlaute**: choose the category (3 options) for a letter/letter group; plus a sentence mode mirroring the school test (tap letters in a sentence and sort them).
2. **Einzahl und Mehrzahl**: see singular + picture, type the plural. Emphasis on umlaut plurals.
3. **Fehlende Buchstaben**: type the missing letter(s) in a word.
4. **Kurze und lange Selbstlaute**: choose short or long. Needs audio (see Audio below).
5. **Wörter mit ie**: see a picture, type the word. Short-i words (Fisch, Kissen) are mixed in, so the child chooses: long i → ie, short i → i. Land label: "i oder ie?".
6. **Austernbank** ("a, o, u oder ä, ö, ü?"): see singular + picture, first decide whether the vowel gets two dots for the plural (the dots are two pearls; "Bleibt so" if not; for au: "Wird aus au ein äu?"), then type the plural. A wrong decision is a wrong try with a hint. About a third of the words keep their vowel.
7. **Strudel** ("Von vielen zu einem"): see the plural + a picture of many, type the singular (its article is given). After a right umlaut word: "Wände mit ä, weil es von Wand kommt." Trains the school strategy for ä/äu from the other side.
8. **Walbucht** ("Groß oder klein?"): a short noun, verb or adjective stands alone with its first letter missing; the child picks the big or the small letter. Nouns stand without their article. After the answer the word kind is shown and read: "Hund ist ein Nomen. Nomen schreibt man groß." The hint is the school's article test. Open from the start (decided 2026-11-29).
9. **Flaschenpost** ("Sätze lesen"): reading whole sentences, in the two formats of the school reading test. *Wort wählen*: a sentence with a gap and two look-alike words (Mutter / Butter); the child taps the one that fits and the other is struck through. *Ende finden*: a picture and a sentence start; the child taps the one of three endings that fits the picture. Tap only (it is a reading task). The speaker reads only the instruction; after a right answer the whole sentence is read aloud. The words come from the child's school word list (given by the parent 2026-11-29) plus our own; sentences are our own, never the publisher's.

**Arena** (decided 2026-11-29, plan/v1-18-arena.md): a separate mode, not a land, open once the first dragon has hatched. The child's dragon fights a wild sea monster; every finished task is a hit, a first-try answer a critical hit, a wrong try a block with the usual hint. The monster always loses on the last task; the child's dragon has no health. Its own task formats, all typed: **Fehlerzauber** (the monster shows the word spelled wrong, using the child's own stored mistake when there is one; type it right), **Zauberspruch** (hear the word, type it), **Satzfalle** (tap the wrong word in a short sentence, type it right). Its words come from the parent's school list and train what the lands don't: ß, double consonants, ck/tz, ng/nk, ch, plus au/ei/eu and ie.

**Second boss, Fangzahn** (decided 2026-12-02, plan/v1-19-fangzahn.md): its own Arena chamber, open from the very first start (the child's egg fights until a dragon has hatched). One format, **Hördiktat**: hear the word and see its picture, type it on a free line with no letter cells (nothing shows the length); each wrong try shows one more letter. Words: exactly the school list of 2026-12-02 (90 words, incl. the name Christina by the parent's decision). Both bosses now show damage stages, blow-ups and a gloating laugh on a miss (no mocking words).

- Exercises 2, 3, 5, 7 are typed; 1, 4, 8 and 9 are choice-based; 6 is a choice, then typed. Typing uses a **custom in-app keyboard** (large keys, Ä Ö Ü ß always visible, no autocorrect), not the iOS system keyboard.
- **Answer strictness:** capitalization matters but is handled gently. A lowercase noun ("hüte") counts as almost right: "Fast! Nomen schreibt man groß." The child fixes it and still earns the reward. An article is never required.
- **Exercise 1 has two modes:** (A) a single letter or letter group → pick 1 of 3 categories; (B) school-test style, where the child taps letters in a sentence and sorts them gelb (Selbstlaut) / grün (Zwielaut) / blau (Umlaut).
- **Exercise 4 marks:** dot under a short vowel (•), line under a long vowel (–), as in Klett materials. The child taps • or –.
- **Exercise 3 scope (v1):** the gap is a single vowel or umlaut, or a vowel group (ie, ei, ai, au, eu, äu; ai added 2026-11-04 as Merkwörter: Kaiser, Hai). No ck/tz/double-consonant gaps in v1.
- **Sessions:** 10 tasks per round, no timers, no daily cap. Every instruction has a speaker button.
- **Personalization:** the parent sets the child's name in the app (never hard-coded) and the game greets the child by it. When an egg hatches, the child types a name for the dragon. The child's favorite colors, animals and themes, which the parent will supply, shape the dragons and worlds.
- No syllable splitting (Silbentrennung). Explicitly out of scope.
- Wrong typed answers never punish: graded hints (rule hint → partial reveal → show answer and retype). Wrong words come back more often (per-word spaced repetition). Quizzes are the one exception (see "Raten kostet Kristalle" below).
- Rewards: points and crystals for correct answers, eggs that hatch into collectible dragons that grow (hatchling → young → grown) and show moods (idle, happy, sleeping), new worlds/levels unlocked by progress. Rules (decided 2026-11-04):
  - Crystals: 3 right on the first try, 2 after one hint, 1 after more help; +10 for every finished round. Only two things lower the crystals shown on Home: a wrong tap in a quiz (next point) and buying in the Drachenmarkt (Part 22). The hoard pile and the sync count every crystal ever earned (shown + taken + spent), so the pile never shrinks.
  - **Raten kostet Kristalle** (decided 2026-12-06, Part 21; the parent saw the child tapping at random for crystals): in the quizzes (Laute with buttons and sentence coloring, Kurz oder lang, Austernbank's pearl step, Walbucht, Flaschenpost, Satzfalle in the Arena) every wrong tap (or wrong *Fertig* check) costs **2 crystals**, and a quiz item pays only when right on the first try (3), otherwise 0. Two-step items (Austernbank, Satzfalle): the wrong tap costs 2, then typing the word right still pays 2 or 1. A penalty only drains the current goal, down to empty, and never takes more than the child still holds (the Drachenmarkt may have emptied the purse): a ready egg, a growth step and open lands are never undone. The loss is shown at once (a big "−2", crystals flying out, a sound, the narrator says it) and on the round summary ("−… verloren"). Typed exercises stay penalty-free.
  - One goal at a time, filled with crystals (decided 2026-11-05, replaces growth by rounds): the egg needs 100 → it hatches a baby; the child then feeds that dragon 100 → young, 100 more → grown; the grown dragon finds the next egg. Extra crystals carry into the next step. Never shrinks. A full goal takes its step when the round ends, or on Home if the child left the round early (decided 2026-11-05).
  - Every step (hatch, young, grown) opens the next land. Order: Mehrzahl (open at start, the biggest test gap) → Austernbank → Strudel → Fehlende Buchstaben → i oder ie? → Laute → Kurz oder lang (new lands placed early 2026-11-16, they target the biggest gap; Kurz oder lang is blocked for now). Walbucht and Flaschenpost are open from the start on every profile and are not part of this order. Eggs hatch in roster order: the nine land dragons first (Flaschenpost's kraken dragon right after Perlenriff's, Walbucht's whale dragon right after Strudel's), then the rest; 16 dragons.
  - Living dragons (decided 2026-11-16, Part 6b): things to look at and play with that change no rule (the quiz penalty of Part 21 came later and is separate). The egg cracks as it fills and a fed dragon glows when it is almost full; a round with every item right on the first try gets a bigger celebration and the same crystals; every hatched dragon has a card (kind, power, home, size, and its favorite word: the first word the child got firmly right while feeding it); a dragon that becomes grown carries the child on a flight through the grotto to the next egg, and can fly again from its card. The flight has no score, no timer and no crystals. Not added, on purpose: streaks or daily bonuses, random loot, timed challenges. (A shop was rejected here too; Part 22 reversed that on 2026-12-06.)
  - Arena (Part 18): same crystals as any round (3 / 2 / 1, +10; Satzfalle's tap step costs 2 per wrong tap, Part 21). A beaten monster becomes a trophy in the Collection, display only.
  - **Drachenmarkt** (decided 2026-12-06, Part 22): the child spends the crystals shown on Home. Buying lowers them (`spent` counts it); the goal, dragons, lands and Arena are untouched. On sale: 4 armor steps per grown dragon (Muschelpanzer → Wrack-Bronze → Kristallrüstung → Goldene Hortrüstung, each replaces the last, bought per dragon in order; a dragon in armor is shown awake, never asleep; its pictures are made when it grows), things with fixed spots in the hoard chamber (incl. a Christmas tree), and dragon powers (breath, glow, aura, flight trail; looks only). No random loot, no limited offers, no help for sale, no eggs for crystals, no selling back.
  - The child types their own name on first start (v1); parent mode takes this over in v2.
- Progress stored locally on the device (IndexedDB, `navigator.storage.persist()`), with JSON backup export/import in the parent panel. **Since Part 20 (decided by the user 2026-12-06) it is also copied to our own server** (Laravel + Filament in `backend/`, `api.drachen.webchefs.software`), so the same game can open on several devices: the app registers itself with a random device id, the child's first name as typed, and the game state (crystals, dragons, lands, trophies, word progress). The admin sets a login + password in the panel and gives them to the parent. Stored per device: random id, token hash, user agent, last seen; no IP address, no e-mail, no third party, no tracking. Deleting the player in the panel deletes everything. The device stays the place the game reads and writes; sync runs in the background and the game works without it. **Before any commercial release:** this is a child's data on a server, so it needs a privacy notice, parental consent at registration, and a deletion path the parent can use. Installed-PWA storage is separate from Safari's, so all parent work happens inside the installed app.
- Works offline after first load. Internet only needed for first install, updates, and to carry the game to another device (Part 20).
- **Audio:** every spoken text is an **AI-generated clip** from **ElevenLabs** (`eleven_v3`, German, speed 0.85), generated at build time on the parent's Mac and bundled as MP3, so it plays offline. The child's app never calls ElevenLabs. Voices from the ElevenLabs voice library, chosen by the parent (2026-11-04): **Knurps** (playful chipmunk) narrates every instruction, tip and feedback line in three tones (cheerful, playful, warm; eleven_v3 audio tags); every word, plural, sound and sentence is made in four voices (**Kermy**, **Hopsi**, **Emmy**, **Carola**) and the app picks a random clip (voice or tone) each time a text is spoken. Carola (sharp, clear educational voice) replaced Knurps in the word rotation on 2026-12-06: the child spells what they hear, and the chipmunk voice was not clear enough; the parent chose her after an audition of five clear German voices on the game's own words. Her clips are made with `eleven_multilingual_v2`, the model her voice is verified for: on `eleven_v3` about 1 in 10 of her clips came back silent, cut off or padded with noise. Single letters (the sounds a, e, i …) are sent to ElevenLabs as capitals, because eleven_v3 returns silence for a bare lowercase letter; the script also drops any clip that comes back silent. `src/content/audio-sources.json` records the voice of every clip. The device's own voice (`speechSynthesis`, de-DE) is only a fallback for text without a clip (e.g. parent-added words until their clips are generated, see Part 14).
  - Why not Gemini TTS any more: Tier 1 caps at 100 requests per model per day, so the seed would have taken a week; Google Cloud TTS (Chirp 3 HD) had no cap but less warmth. ElevenLabs Starter: 40,000 credits a month, enough to make every clip in one run.
  - Library voices can be withdrawn by their owners (notice as of 2026-12-06: Carola 30 days, Kermy, Hopsi, Emmy and Knurps two years). Clips already bundled keep working; only new clips (e.g. for parent-added words, Part 14) need the voice to still be in the library.
  - Terms: ElevenLabs paid plans include commercial use of the generated audio; library voices may be used under the plan. The ElevenLabs account belongs to the parent (adult); no child data is sent, only our own word lists. **Before any commercial release:** re-check the ElevenLabs terms for library voices in a children's product.
- Word pictures: **AI-generated illustrations** (OpenAI GPT Image, via a build-time batch script; free library assets where one set fits the style) in one consistent style, bundled with the app for the seed content. A fallback for parent-added words (emoji or photo) is still to be decided.
- Seed content: about 370 Klasse 2 items across the nine exercises, written by us and reviewed by the parent.

**Release plan**
- v1: five exercises, seed content, rewards loop, offline install.
- v2: parent panel (add words/questions, Excel/CSV import via bundled SheetJS with a template file, progress and problem-word view, backup).

**Open decisions:** image fallback for parent-added words, parent-gate mechanism (proposed: long-press + an adult-level sum). Production domain: https://drachen.webchefs.software.

**Future (not a goal now):** the app may be commercialized later. The main goal stays the personal game. Avoid choices that would block a later release (asset licenses, publisher content, personal data in the bundle), but don't build for it.

## Brand Commitments

- Name: **Drachen-Arena**. Tagline: "Deutsch lernen, Drachen sammeln und Abenteuer erleben!"
- World: colorful, friendly dragons, eggs, crystals, magical lands. Chosen visual world: **Drachenhort** – the child's dragon sleeps on a treasure hoard in a turquoise sea grotto (details in DESIGN.md).
- Child's favorites (from the parent): turquoise and gold; ocean and sea creatures; dragons are the main theme; feel magical, glowing, cozy. Nothing specific to avoid.
- Child-facing voice: German, warm and encouraging, short sentences a 7–8-year-old can read.

## Evidence on Hand

- Original brief (Polish), in conversation.
- Photo of the graded Lernzielkontrolle 1 worksheet (in conversation, not in repo). The child's name and worksheet must not be shipped in the app.
- No word lists, artwork, or Excel files provided yet. Do not invent curriculum claims beyond standard Klasse 2 content.

## Product Principles

1. **Real school content over game filler.** Every task should be one the child could meet in a Klasse 2 test.
2. **Target the actual mistakes.** Umlaut plurals and ü/ö/i come first; repetition follows what the child gets wrong.
3. **Mistakes are safe, guessing is not.** A wrong typed answer gets a hint and a retry and never loses rewards. A wrong tap in a quiz costs 2 crystals, shown clearly, so reading beats guessing (Part 21).
4. **The child types the word.** Recognition alone isn't enough; spelling is produced, not picked, wherever the brief says so.
5. **Parent keeps it current.** Adding school material should take minutes.

## Accessibility & Inclusion

Early reader: minimal text, large type, audio for every word, large touch targets for small fingers, no time pressure.
