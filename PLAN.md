# Drachen-Arena – Plan

Tick boxes as you go. Each part links to a detail file with the full task list and the "done when" check.
Product facts live in [PRODUCT.md](PRODUCT.md).

---

## v1 – The game (child can play, offline, installed)

- [x] **Part 1 – Setup & first deploy** → [plan/v1-01-setup-deploy.md](plan/v1-01-setup-deploy.md)
  Empty PWA live on Forge and installed on the iPhone.
- [x] **Part 2 – Visual world** → [plan/v1-02-visual-world.md](plan/v1-02-visual-world.md)
  Kid's favorites collected, look and feel decided, DESIGN.md written.
- [x] **Part 3 – Core engine** → [plan/v1-03-core-engine.md](plan/v1-03-core-engine.md)
  Storage, word model, answer checking, hints, repetition, AI voice clips (Gemini, offline), custom keyboard.
- [x] **Part 4 – Five exercises** → [plan/v1-04-exercises.md](plan/v1-04-exercises.md)
  All five exercise screens working with test words.
- [ ] **Part 5 – Seed content** → [plan/v1-05-content.md](plan/v1-05-content.md)
  ~150–200 Klasse 2 words, reviewed by parent.
- [x] **Part 6 – Rewards & worlds** → [plan/v1-06-rewards.md](plan/v1-06-rewards.md)
  Crystals, eggs, dragons, worlds, naming, greeting.
- [ ] **Part 6b – Living dragons** → [plan/v1-06b-delight.md](plan/v1-06b-delight.md)
  Tap-to-wake dragon, egg cracks as it fills, perfect-round show, dragon trading cards, ride the grown dragon to the next egg. No rule changes.
- [ ] **Part 7 – Images** → [plan/v1-07-images.md](plan/v1-07-images.md)
  AI-generated word pictures, dragons (poses + growth), eggs, worlds, app icon, free library assets; art built into the screens, critique + polish.
- [ ] **Part 8 – Test & release v1** → [plan/v1-08-release.md](plan/v1-08-release.md)
  Tested on the real iPad and iPhone, kid plays first session.

## v1.1 – More grottos

- [ ] **Part 15 – Two plural grottos** → [plan/v1-15-plural-grottos.md](plan/v1-15-plural-grottos.md)
  Austernbank (does the vowel get dots?) and Strudel (plural → singular), each with its own dragon.
- [ ] **Part 16 – Walbucht (Groß oder klein?)** → [plan/v1-16-walbucht.md](plan/v1-16-walbucht.md)
  Open from the start: short nouns, verbs, adjectives; pick a big or small first letter; the answer names the word kind.
- [ ] **Part 17 – Reading grotto** → [plan/v1-17-reading-grotto.md](plan/v1-17-reading-grotto.md)
  Flaschenpost: read sentences, pick the ending that fits the picture or the right word of a look-alike pair. Open from the start.
- [ ] **Part 18 – Arena** → [plan/v1-18-arena.md](plan/v1-18-arena.md)
  The child's dragon fights a sea monster; every task is a misspelled spell to type right. Words from the school list.
- [ ] **Part 19 – Fangzahn and the big fight** → [plan/v1-19-fangzahn.md](plan/v1-19-fangzahn.md)
  A second boss, open from the start (the egg fights before the first hatch): heard word + picture, typed on a free line, one more letter per wrong try. Both bosses get blow-ups, damage stages and a gloating laugh on a miss.
- [ ] **Part 21 – Raten kostet Kristalle** → [plan/v1-21-quiz-penalty.md](plan/v1-21-quiz-penalty.md)
  A wrong tap in a quiz costs 2 crystals, shown clearly; a quiz pays only on the first try. Stops guessing for crystals.

## v1.2 – Same game on every device

- [ ] **Part 20 – Backend & sync** → [plan/v1-20-backend-sync.md](plan/v1-20-backend-sync.md)
  Laravel + Filament backend: the app registers itself, the admin sets a login, the child's crystals, dragons and progress follow them to every device.

## v1.3 – Drachenmarkt

- [ ] **Part 22 – Drachenmarkt** → [plan/v1-22-drachenmarkt.md](plan/v1-22-drachenmarkt.md)
  Spend crystals: 4 armor steps per grown dragon, things for the hoard chamber (incl. a Christmas tree), dragon powers. Goal, lands and pile untouched.

## v2 – Parent panel

- [ ] **Part 9 – Parent mode & settings** → [plan/v2-09-parent-mode.md](plan/v2-09-parent-mode.md)
  Parent gate, child name, settings.
- [ ] **Part 10 – Manage words** → [plan/v2-10-manage-words.md](plan/v2-10-manage-words.md)
  Add, edit, turn off words and questions in the app.
- [ ] **Part 11 – Excel / CSV import** → [plan/v2-11-import.md](plan/v2-11-import.md)
  Template file, import with preview and error list.
- [ ] **Part 12 – Progress & problem words** → [plan/v2-12-progress.md](plan/v2-12-progress.md)
  Stats per exercise, list of words that are hard.
- [ ] **Part 13 – Backup & release v2** → [plan/v2-13-backup-release.md](plan/v2-13-backup-release.md)
  JSON export/import, final test, deploy.
- [ ] **Part 14 – AI helper** → [plan/v2-14-ai-helper.md](plan/v2-14-ai-helper.md)
  Worksheet photo → words, auto-fill fields, topic → items, pictures. Parent reviews everything.

---

## Open questions

- [x] Kid's favorites → turquoise + gold, ocean / sea creatures, dragons first; feel magical, glowing, cozy (recorded in plan/v1-02-visual-world.md, PRODUCT.md)
- [x] Forge domain / subdomain → https://drachen.webchefs.software
- [ ] iPad and iPhone iOS / iPadOS versions (16.4+ preferred)
- [ ] Picture fallback for parent-added words (emoji or photo) – needed in Part 10
