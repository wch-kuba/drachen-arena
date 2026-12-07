---
name: Drachen-Arena
description: Offline German spelling game for one Klasse 2 child, set in a dragon's treasure grotto under the sea.
colors:
  rock-0: "#041c22"
  rock-1: "#072830"
  rock-2: "#0b3540"
  rock-3: "#10444f"
  rock-4: "#165562"
  hoard-band: "#5c4a24"
  tq-700: "#0c7a76"
  tq-500: "#17a39c"
  tq-300: "#3fd3c6"
  tq-100: "#b4f0e7"
  gold-800: "#8a5414"
  gold-600: "#c98426"
  gold-500: "#e2a23c"
  gold-300: "#f7c86e"
  gold-100: "#ffe7b5"
  glass: "#e6f6f2"
  glass-dim: "#c7e6df"
  ink: "#05262c"
  ink-soft: "#2a5058"
  foam: "#eafbf7"
  foam-soft: "#a6d3cc"
  coral: "#ff8a6b"
  coral-100: "#ffe1d6"
  legend-gelb: "#ffe03a"
  legend-gruen: "#3dbb5a"
  legend-blau: "#2f7de1"
  legend-blau-text: "#ffffff"
typography:
  root:
    fontFamily: "Andika, system-ui, sans-serif"
    fontSize: "clamp(20px, 15px + 1vw, 28px)"
    fontWeight: 400
    lineHeight: 1.35
  display:
    fontFamily: "Andika, system-ui, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 700
    lineHeight: 1.1
  answer:
    fontFamily: "Andika, system-ui, sans-serif"
    fontSize: "2.6rem"
    fontWeight: 700
    lineHeight: 1.1
  headline:
    fontFamily: "Andika, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
  button:
    fontFamily: "Andika, system-ui, sans-serif"
    fontSize: "1.4rem"
    fontWeight: 700
  title:
    fontFamily: "Andika, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
  prompt:
    fontFamily: "Andika, system-ui, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 700
  body:
    fontFamily: "Andika, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  letter: "8px"
  key: "10px"
  cell: "14px"
  tile: "18px"
  plaque: "22px"
  pill: "999px"
spacing:
  xs: "0.35rem"
  sm: "0.6rem"
  md: "0.9rem"
  lg: "1.25rem"
  xl: "1.5rem"
  tap: "2.9rem"
components:
  button-gold:
    backgroundColor: "{colors.gold-500}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
    height: "3.4rem"
    width: "100%"
  button-gold-disabled:
    backgroundColor: "{colors.glass-dim}"
    textColor: "{colors.ink-soft}"
  button-round:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "{spacing.tap}"
  plaque:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plaque}"
  feedback-right:
    backgroundColor: "{colors.gold-100}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plaque}"
    padding: "0.75rem 0.9rem"
  feedback-almost:
    backgroundColor: "{colors.coral-100}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plaque}"
    padding: "0.75rem 0.9rem"
  cell-empty:
    backgroundColor: "{colors.rock-3}"
    textColor: "{colors.foam}"
    typography: "{typography.answer}"
    rounded: "{rounded.cell}"
    width: "2.6rem"
    height: "3.35rem"
  cell-filled:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.ink}"
  cell-right:
    backgroundColor: "{colors.gold-300}"
    textColor: "{colors.ink}"
  cell-flag:
    backgroundColor: "{colors.coral-100}"
    textColor: "{colors.ink}"
  cell-reveal:
    backgroundColor: "{colors.rock-3}"
    textColor: "{colors.gold-300}"
  key:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
    height: "2.5rem"
  key-umlaut:
    backgroundColor: "{colors.tq-100}"
    textColor: "{colors.ink}"
  legend-gelb:
    backgroundColor: "{colors.legend-gelb}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tile}"
  legend-gruen:
    backgroundColor: "{colors.legend-gruen}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tile}"
  legend-blau:
    backgroundColor: "{colors.legend-blau}"
    textColor: "{colors.legend-blau-text}"
    rounded: "{rounded.tile}"
  mark-button:
    backgroundColor: "{colors.glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plaque}"
    padding: "0.75rem"
    height: "5.4rem"
  niche:
    backgroundColor: "{colors.rock-3}"
    rounded: "999px 999px 18px 18px"
---

# Design System: Drachen-Arena

## Overview

**Creative North Star: "Drachenhort"**

The child's own dragon sleeps on a treasure hoard in a turquoise sea grotto. Every crystal the child earns lands on that hoard, so the pile visibly grows: learning is feeding the hoard. The whole app is that one place. Home is the hoard chamber, each exercise is a side chamber of the grotto, and the reward screen drops the round's crystals onto the pile. The world rejects the usual learning-app default of a mascot above a zigzag of round level bubbles and a chunky green button.

The look is a picture book, not an interface. Every screen stands in a painted grotto: dark sea-teal rock under a stalactite roof, darkest at the top, with the hoard's warm gold light rising from below. The only bright materials are amber gold coins and faceted turquoise gems. Anything the child reads or answers on sits on pale sea-glass plaques with dark-teal ink. Every drawn thing has a thick dark-teal outline. Density is low and everything is large: one task per screen, huge letters, thumb-sized targets. The type scales with the device.

The seven lands, one per exercise, are grotto chambers strung along one dotted gold path below the hoard:

| Land | Exercise | Mouth color |
|---|---|---|
| Kristallhöhle | Selbstlaute, Zwielaute, Umlaute | tq-300 |
| Perlenriff | Einzahl und Mehrzahl | gold-300 |
| Austernbank | a, o, u oder ä, ö, ü? (pearl decision, then the plural) | tq-300 |
| Strudel | Von vielen zu einem (plural → singular) | gold-300 |
| Walbucht | Groß oder klein? (first letter, open from the start) | tq-300 |
| Schiffswrack | Fehlende Buchstaben | tq-500 |
| Echo-Grotte | Kurz oder lang? | gold-500 |
| Tiefsee-Garten | i oder ie? | tq-100 |

**Key Characteristics:**
- One world: a dragon's hoard in a sea grotto. The hoard grows with every correct answer.
- A painted grotto wall behind every screen: dark at the top, warm hoard light from below.
- Gold and turquoise gems are the only bright materials. Gems have facets and never look like glossy blobs.
- A 4px dark-teal outline on every plaque, button, cell and drawing.
- Andika everywhere, scaled per device, at a size an early reader can manage.
- Mistakes are coral and warm, never red.
- The school's gelb, grün and blau exist only as the vowel legend.

## Colors

The palette is cold, dark sea-teal rock lit by warm gold from below, with pale sea-glass for reading and one warm coral for mistakes.

### Primary
- **Hoard Gold** (gold-500): the coin body, the hoard mound, and the main fill of the gold button. Amber-leaning on purpose, so it never reads as the school's gelb.
- **Coin Highlight** (gold-300): the cells after a right answer, the cursor cell's dashed border, the focus ring, the dotted path between lands, reward headlines, and emphasized numbers in captions ("128 Kristallen").
- **Coin Shine / Coin Rim** (gold-100 / gold-600 / gold-800): the inner light and raised rim of the gold button, the background of the "right" feedback pane, and the coin's engraved ring.

### Secondary
- **Scale Turquoise** (tq-500), **Bright Gem** (tq-300), **Deep Facet** (tq-700), **Gem Mist** (tq-100): dragon scales, cut gems, land mouths, the marked vowel in Kurz oder lang (tq-700), umlaut keys and the letter-selection highlight (tq-100 with a tq-500 ring).

### Tertiary
- **Warm Coral** (coral) and **Coral Mist** (coral-100): the only feedback color for "almost" and "wrong". Used for the flagged cell's ring and fill, the hint pane, and the dragon's cheek. It is warm and safe.

### Neutral
- **Grotto Rock** (rock-0 to rock-4): a stepped tonal ramp. rock-0 is the preview nav. rock-1 is the page base under the painted grotto wall (and shows while it loads). rock-2 is the lands pane and the empty niches. rock-3 is empty cells and filled niches. rock-4 is dashed slot borders. The painted wall was generated with this ramp as its only palette.
- **Hoard Glow Band** (hoard-band): rock warmed by the gold. Part of the painted wall's palette, where its lowest rocks catch the hoard light.
- **Sea-Glass** (glass) and **Clouded Glass** (glass-dim): plaque, key and round-button surfaces. glass-dim is the disabled gold button.
- **Deep-Teal Ink** (ink) and **Soft Ink** (ink-soft): all outlines and all text on glass. ink-soft is for secondary words on a plaque ("ein", "– viele …").
- **Foam** (foam) and **Soft Foam** (foam-soft): text directly on rock (greetings, land names, captions) and the borders of empty cells. foam-soft is for secondary text and locked lands.

### Reserved: the school legend
- **Gelb** (legend-gelb) = Selbstlaut, **Grün** (legend-gruen) = Zwielaut, **Blau** (legend-blau, white text) = Umlaut. These match the child's school test.

**The Reserved Legend Rule.** Gelb, grün and blau are used only to mark Selbstlaut, Zwielaut and Umlaut: in the legend buttons and on painted letters. Never use them for decoration, status, a land, or a button. Test: if a yellow, green or blue UI color shows up anywhere other than the vowel exercise, it is a bug. The rule covers interface color. Illustrations are exempt: an object keeps its true color (a green pear, a red apple), and each dragon has its own colors (DESIGN.md › Drawn art), because the child asked for twelve clearly different dragons.

**The Two Treasures Rule.** Gold and turquoise gems are the only bright materials in the world. Everything else is rock, sea-glass or ink.

**The Never Red Rule.** Mistakes use coral. No red exists in the interface. Illustrations (a red apple, the red Koralle dragon) are not interface color.

## Typography

**Display Font:** Andika (with system-ui, sans-serif)
**Body Font:** Andika (with system-ui, sans-serif)

**Character:** Andika is a SIL font (OFL license) built for early readers. Its single-storey a and clear letter shapes match the school worksheet print. It is self-hosted as woff2 in `public/fonts` (weights 400 and 700, `font-display: block`), so the app never flashes a fallback face and never loads anything from the network.

The root size is fluid (see `typography.root`): about 20px on iPhone, about 23px on iPad portrait and about 27px on iPad landscape. Every rem in the system scales from that size.

### Hierarchy
- **Display** (700, 2.6rem, 1.1): reward headlines ("9 von 10!", "Dein Ei ist geschlüpft!"), in gold-300 on rock.
- **Answer** (700, 2.6rem, 1.1): the word being worked on and the letters inside answer cells. It is 3.2rem from 700px up and 2.1–2.2rem on phones. The Kurz oder lang word is 3.4rem with 0.04em tracking. The vowel-legend sentence is 2.1rem with 1.5 line height.
- **Headline** (700, 1.75rem): the home greeting and screen titles on rock. The lands heading is 1.5rem.
- **Button** (700, 1.4rem): the gold button label. In the keyboard's Fertig button it is 1.25rem.
- **Title** (700, 1.25rem): land names and niche names.
- **Prompt** (700, 1.15rem): the task line on an exercise plaque and the feedback text (1.1rem).
- **Body** (400, 1rem, 1.35): land descriptions, captions and sub-lines.

**The One Face Rule.** Andika is the only typeface. No second display face, and no system fallback is accepted as the shipped look.

**The Two Weights Rule.** Use 400 and 700 only. Anything the child must act on or read as the answer is 700.

## Layout

There are three device postures. iPad is the main device; iPhone portrait is secondary.

- **Phone (up to 699px):** one column. On exercise screens, padding and gaps tighten (gaps 0.6rem, card padding 0.6–0.75rem), and cells and the picture shrink. The keyboard grows instead: it takes the full screen width (see Keyboard). That keeps the whole keyboard and its Fertig button on screen without scrolling. Short phones (height up to 860px) tighten further; the shortest (up to 700px, iPhone SE) also use 2.05rem keycaps, and while a hint pane is open the task line steps aside (it has been read, and the hint has its own speaker).
- **iPad portrait (700px and up):** a shared center column with a maximum width of 46rem for exercises, the collection and the lands. Nothing stretches edge to edge. Cells grow to 3.2 × 4.1rem and keys to 3rem tall.
- **iPad landscape (900px and up, landscape):** two panes. Home puts the hoard stage on the left (1.15fr) and the lands as a scrollable right pane (1fr). Exercises split into a left column (task plaque, feedback) and a right column (cells plus keyboard or answer buttons). The reward screen puts the art on the left (1.2fr) and the headline and actions on the right.

**Fit (decided 2026-11-05).** The app is a fixed frame exactly the dynamic viewport tall: the page never scrolls, zooms or rubber-bands. Each screen paints its grotto under the notch and home indicator and keeps its content clear of them (`--safe-top` / `--safe-bottom`). Only two panes scroll, inside themselves: the lands (below the stage in portrait, the right pane in landscape) and the dragon niches. Every screen keeps its answer side at full size (keyboard, cells, options, the gold button); when height runs short the rest gives way in order: free room first, then the picture (down to a floor of about 3rem, since it carries the task), then the spacing. Art on Home, reward, welcome and hatch sizes itself to the room it gets (container queries), never the other way round. Letter cells narrow together when a long word would run off the side. The main action sits at the bottom within thumb reach. On exercise screens the task floats in the middle of the room above the answer side. Spacing uses the rem steps in `spacing`, and touch targets are never smaller than `spacing.tap` (2.4rem only for the small round buttons in the exercise bar).

**The Thumb Rule.** The one primary action on a screen is a full-width gold button at the bottom.

## Elevation & Depth

Depth comes from two sources: the painted grotto wall behind everything, and soft blurred drop shadows under the glass and gold pieces sitting on that rock. Shadows are always blurred. Recessed things (niches) use an inset shadow.

### Shadow Vocabulary
- **Plaque lift** (`box-shadow: 0 6px 14px rgb(0 0 0 / 0.35)`): plaques and the kurz/lang buttons.
- **Coin lift** (`box-shadow: inset 0 0 0 3px gold-300, inset 0 0 0 6px gold-600, 0 8px 18px rgb(0 0 0 / 0.45)`): the gold button. The inner rings give it a minted rim.
- **Small lift** (`box-shadow: 0 4px 10px rgb(0 0 0 / 0.35)`): round buttons.
- **Keycap** (`box-shadow: inset 0 -3px 5px rgb(5 38 44 / 0.18), 0 3px 6px rgb(0 0 0 / 0.35)`): keys. When pressed, the shadow drops away and the key moves down 2px.
- **Niche hollow** (`box-shadow: inset 0 10px 18px rgb(0 0 0 / 0.45)`): collection niches.

**The Light From Below Rule.** The light source is the hoard. The grotto wall is darkest under the roof and warms toward the bottom, where the gold glows. Never light the scene from the top.

**The Soft Shadow Rule.** Every shadow is blurred. Pressed states move the piece down (translateY 2–3px) and drop the shadow. They never use a hard offset slab.

## Shapes

The form language is rounded and outlined, like a picture book: every plaque, button, cell, key and drawing has a 4px ink outline (3px on keys). Corners step up with size, from 8px on painted letters to 10px on keys, 14px on cells, 18px on legend tiles and the base of niches, and 22px on plaques. Round buttons and the gold button are full pills or circles. Arches belong to the grotto: the painted land entrances are stone arches, and collection niches are rounded arches (999px top corners, 18px base). The stalactite roof is part of the painted wall. Gems are always cut and faceted with a small glint, painted or drawn.

**The Outline Rule.** If it is drawn, it has a dark-teal outline. The only exceptions are thin facet lines, glints and the dotted path.

## Components

### Buttons
- **Gold coin button (primary):** a full-width pill, at least 3.4rem tall, with a 4px ink outline. The fill is a radial gradient from gold-100 through gold-300 and gold-500 to gold-600, lit from the upper middle. It has the double inset rim and a Coin lift shadow. Label: Button type in ink. Pressed: moves down 3px and scales to 0.98 over 120ms on ease-out. Disabled: glass-dim fill, ink-soft text, small lift. There is only one per screen.
- **Round button:** a sea-glass circle (2.9rem, or 2.4rem in the exercise bar) with an ink outline and an icon in ink. Used for close and read-aloud. Pressed: moves down 2px.
- **Read-aloud without a voice:** when the device has no German voice, the speaker round button stays in place but goes quiet: glass-dim fill, ink-soft icon, no shadow, no press. The layout never jumps and nothing tells the child off.
- **Quiet text action:** a second way out on a screen that already has its gold button (for example "Zur Grotte" under "Noch eine Runde") is foam text on the rock with a 3px gold-300 underline, at least `spacing.tap` tall. Never a second gold button.
- **Answer button (kurz / lang):** a sea-glass plaque-shaped button, at least 5.4rem tall, showing the Klett-style mark (a dot under the vowel for short, a bar for long) above the word.
- **Focus:** every focusable element gets a 4px gold-300 outline with a 3px offset.

### Plaques
- **Corner Style:** 22px with a 4px ink outline.
- **Background:** glass with ink text. The "right" feedback pane is gold-100; the "almost" and hint panes are coral-100.
- **Shadow Strategy:** Plaque lift.
- **Use:** the task card (prompt row with a read-aloud button, word picture, word), feedback panes (icon at 2rem plus text), the crystal counter (tabular numbers), the name field and the update banner. Greetings, land names, captions and reward headlines sit directly on the rock in foam or gold-300, not on plaques.
- **Update banner:** "Neue Version verfügbar" with a gold "Aktualisieren" button. After the tap the button gives way to "Wird aktualisiert …" and a gold bar (glass-dim track, 3px ink outline, gold-100 → gold-500 fill) in the same plaque. The bar follows the service worker's phases and creeps toward 90% in between, so it never stands still; after 10 s the app reloads anyway.

### Answer cells
The answer is built on a fixed grid of letter cells, one per letter of the answer.
- **Empty:** a rock-3 fill with a 4px foam-soft border, 14px corners.
- **Cursor:** a dashed gold-300 border.
- **Filled:** glass fill, foam border, ink letter.
- **Right:** every cell turns gold-300 with an ink border and pops with a stagger.
- **Flag (almost):** coral-100 fill, coral border and a 4px coral ring on the offending cell only.
- **Reveal (hint):** dashed gold-300 border with the letter in gold-300 on rock, as a model to copy.
- **Gap word (Fehlende Buchstaben):** the given letters stand directly on the rock in foam (Answer type), with the gap cells inline between them. On a right answer the given letters turn gold-300 with the cells.
- **Changed vowel:** in a plural hint, the vowel that changes is a gold-300 chip with a gold-600 ring, both in the singular on the task plaque and in the hint text ("Aus **u** wird **ü**.").

### Keyboard
A built-in German QWERTZ keyboard; the system keyboard and autocorrect are never used. Ä, Ö, Ü and ß sit in their own top row with wider keys tinted tq-100. Keys are glass with a 3px ink outline, 10px corners and the Keycap shadow. Each key's tap area has no gaps: the visible keycap sits inside it, so a tap between two caps still hits a key. Shift and backspace are wider keys with icons and fill the bottom row. On phones the keys run to 4px from the screen edges (Fertig keeps the screen padding), the outline is 2px and letters are 1.1rem, so even a capital W fits a 375px-wide screen. Shift shows as tq-100 while it is on. Fertig is a gold coin button under the keys and stays disabled until the answer has a letter. Pressing a key (touch or a hardware keyboard) moves it down 2px and scales it to 0.94 for a moment, then it settles back with ease-settle. A hardware keyboard types into the same answer; Enter means Fertig, or Weiter after a right answer.

### Vowel legend (signature, reserved)
In the Kristallhöhle sentence, every letter is a tappable span (8px corners); a Zwielaut is one span of two letters. Selected letters get tq-100 with a 3px tq-500 ring. Below the sentence are three outlined tiles (18px corners) in legend gelb, grün and blau, each with its letters and its term. Painting a letter gives it the legend color; tapping a painted letter picks it up again. This is the only place those colors exist.
- **After a check:** right colors stay. Letters still to do get a soft coral ring on coral-100 (try 1), then a dashed ink outline with a thick bar in the legend color they need (try 2), then the right colors are filled in (try 3).
- **One sound (mode A):** the letter group sits big (4.2–5.2rem) on a foam tile with an ink outline. The three legend tiles show only their terms; their letters rise in with the rule hint. A right answer paints the tile in its legend color with the cell pop.

### Answer options
Legend tiles and the kurz/lang buttons share one state set. Pressed: down 2px, scale 0.97. **Wrong:** a sideways nudge, then quiet (desaturated, half opacity, no shadow, disabled). **Last one left:** a 4px gold-300 ring, offset 3px, with the "So ist es richtig. Tipp darauf." pane. **Chosen right:** the same gold ring with the cell pop; the others go quiet. Then the gold Weiter button appears below.
- **Kurz oder lang mark:** before the answer, a soft "?" sits under the target vowel (tq-700). After the right answer the Klett mark rises in under it: an ink dot for kurz, an ink bar as wide as the vowel for lang.
- **Listen instead of a picture:** while a Wörter-mit-ie item has no picture, a big round speaker (5.4rem, 4.4rem on phones) takes the picture's place and the word is read on open.
- **Hint panes** carry a small round speaker at their end, so every hint can be heard.
- **Pearl decision (Austernbank):** the singular's vowel stands as a foam tile in the word (3px ink outline, 12px corners). Two answer options in the kurz/lang button shape: the vowel letter with its two dots drawn as **pearls** (white with a cool tq-100 sheen, 2px ink outline, lit from the upper left) labelled "Zwei Punkte", and the plain vowel labelled "Bleibt so". A right "Zwei Punkte" sends both pearls on a weighted arc (760ms, the gem-flight curve, 70ms apart) onto the vowel tile, which then turns gold-300 with a gold-600 ring and the cell pop, now showing ä/ö/ü/äu; "Bleibt so" rings the tile gold. Then the typed plural takes over with the changed vowel already marked. A wrong choice follows the shared option states; the pearls of the last option left glint gold. Reduced motion: no flight, the tile changes in place.
- **Letter decision (Walbucht):** the word stands on one line with its first letter as an empty foam tile (3px ink outline, 12px corners), the rest written; long words shrink to fit a phone, never wrap. The word is read on open. Two options in the kurz/lang button shape: the tall capital (4.2rem) labelled "groß" and the small letter (2.8rem, same baseline) labelled "klein", so the size difference itself is the cue. A right choice sends the letter on a weighted arc (700ms, the gem-flight curve, gold-300 with an ink stroke) into the tile, which turns gold-300 with a gold-600 ring and the cell pop; the word kind (Nomen, Verb, Adjektiv) rises in tq-700 under the word and the gold pane says and reads "Hund ist ein Nomen. Nomen schreibt man groß." A wrong choice follows the shared option states with the article test as the hint ("Kannst du der, die oder das davor sagen? Dann schreibt man es groß."). Reduced motion: no flight, the tile fills in place.
- **Strudel word:** the plural on the task plaque ("viele Wände – eine …") spins in from a soft swirl when the task opens (820ms ease-settle, from blur 6px, -14°, 1.35×). The singular's article stands before the cells in foam-soft at normal weight; only the noun is typed. A right umlaut word marks the changed vowel gold in the plural and says "Wände mit ä, weil es von Wand kommt." in the gold pane, read aloud.
- **Flaschenpost sentence:** the sentence stands on the task plaque in bold (2rem on iPad, 1.35rem on phones, balanced wrapping, about 28ch wide). The gap is an empty answer cell inside the line: a 3px dashed tq-700 box as wide as the longest option, so its size never gives the answer away. *Wort wählen*: two big word options side by side in the kurz/lang button shape (2rem). *Ende finden*: the picture above the sentence start; three endings stacked full width, left-aligned like the sentence they finish. Options follow the shared states. A right answer fills the gap in gold-300 with a gold-600 ring and the cell pop, and the whole sentence is read aloud; in *Wort wählen* the other word gets a 4px ink strike-through (the school's "streiche durch"). With two words, one wrong tap shows the reading tip and points at the one left at once.

### Navigation
- **Lands path:** the painted cave entrances (nine) (6rem, the chamber visible inside) alternate left and right along one dotted gold-300 path, one S-bend per land (drawn from the number of lands). Each mouth has its name (Title type) and its description (Body type, foam-soft) on a rock-2 backing, so the path runs behind the labels. Locked lands have a rock-3 arch with a lock and say "Noch verschlossen"; the one that opens next names the next step: "Öffnet sich mit dem nächsten Ei" while an egg fills, "Öffnet sich, wenn Funkel wächst" while a dragon is fed. Under the hoard caption, a quiet text action "Deine Drachen" leads to the collection. Pressed: the mouth scales to 0.96.
- **Exercise bar:** a close button plus a track of 10 gem slots. Earned gems are faceted turquoise; empty slots are rock-colored outlines.

### Collection niches
Rounded arches carved into rock (rock-3 with the Niche hollow shadow), in a grid, under a round back button and the "Deine Drachen" title. The newest dragon spans the full width. Each dragon shows its name (Title) and its stage; the one being fed also says what it still needs ("Junger Drache · Noch 36 Kristalle"). After the dragons comes the next egg: in progress with its fill caption while it fills, or, while a dragon is fed, a carved slot with "Kommt, wenn Funkel groß ist." Then one empty niche per dragon still to find: rock-2 with a dashed rock-4 border and a dashed egg silhouette carved into it. The child sees how many are left, never what they are.

**Dragon cards (Part 6b):** a hatched dragon's niche is a button. A tap holds its card up over the dimmed niches (rock-0 at 88%), the back button in its usual corner closes it. The card is sea-glass, 5 : 7, with the gold button's minted double rim (gold-300, gold-600) and the Plaque outline; it is as big as the room allows (up to 25rem wide) and its type scales with it. **Front:** the dragon at its stage in an arched rock window (the niche's shape and hollow), its name (700) and stage (ink-soft). **Back:** the name with a read-aloud button, then four or five label-and-value pairs: Art, Kraft, Zuhause, Größe (by stage), and Lieblingswort when it has one; its egg sits in the corner as the card's seal. A tap on the card turns it (560ms, ease-settle, around its vertical axis; the faces swap as it passes edge-on); the quiet text action "Karte umdrehen" under it does the same. A grown dragon's card has the screen's gold button: "Fliegen!" (see Drachenflug). Card texts are per dragon kind in `src/content/dragons.ts`: short, cool, never cute. Eggs still to find have no card.

**Growth:** every dragon has its own picture per stage (baby proportions, slim young dragon, grown hero). Every picture fills the same canvas, so the stage is also shown by size: 0.5 (Drachenbaby), 0.75 (Junger Drache) or full size (Großer Drache), scaled from one ground line (`STAGE_SCALE` in art.tsx, `data-stage` on `.dragon-pic`). The newest dragon spans the full width; the picture sits on the niche floor (`object-position: bottom`).

### Name entry
Used twice: the child's own name on first start ("Wie heißt du?") and a new dragon's name after hatching. A plaque holds the question with its read-aloud button and a foam name line (2.2rem, 700) with a still gold-600 caret (the caret never blinks: only a new egg may). Below it, the built-in keyboard; shift is on for the first letter, because names start with a capital. Up to 12 letters. The Fertig button stays disabled until there is a letter. On iPad landscape the name entry is the right pane.

### Login (Part 20)
- **Use:** once per device, to open a game saved on our server; a parent sits next to the child. Reached by quiet text links only (the `reward-home` style): "Ich habe schon einen Drachenhort" under the keyboard on first start, "Anmelden" at the end of the grotto path on Home (only while the game has no login).
- **Form:** one plaque at the top of the screen (so the system keyboard never covers the button): lead line, two labelled fields, message, gold button. Round back button and a gold-300 title on the rock, as in the collection.
- **Fields:** the only **native inputs** in the app (logins hold digits and "-", password managers can fill them). Foam pane, ink outline, radius 14px, gold caret: the name line's look. "Zeigen/Verstecken" is quiet ink-soft text inside the password field.
- **Message:** coral-100 pane with a full coral border (never red, never a side bar); it takes no room while empty.

### Reward and egg
- **Round summary:** score headline, the round's crystals including the bonus, then the bonus line in gold-300 ("+10 extra für die ganze Runde!"). Only the goal stands on the hoard: the egg in its dragon's colors, or the dragon being fed (happy pose, sized 0.53 / 0.69 / 0.85 of the pile by stage, so a baby still reads at a glance). A dragon that just grew still shows its old size here; the grow screen reveals the new one.
- **Goal meter:** ten gem slots, one per 10 crystals of the 100 every step needs, with "Noch 36 Kristalle, dann schlüpft dein Ei." or "Noch 40 Kristalle, dann wächst Funkel." under it. With every dragon found and grown, the meter is gone and the newest dragon stands on the pile.
- **Almost there (Part 6b):** the goal shows how close it is, on Home, the summary and the collection. An egg gets inked cracks, drawn over its picture like the hatch's cut line: one from 50%, more from 75%, and from 90% the dragon's gold-100 light shines through them and the egg twitches every few seconds. A fed dragon glows gold from below from 90% (the grow moment's gold-300 drop shadow, softer). The step still costs 100 crystals.
- **Perfect round (Part 6b):** every item right on the first try. Under the score stands "Alles beim ersten Mal! Wie ein echter Drachenmeister!" (read aloud), twenty coins and gems rain past the whole screen (1.7s each, 75ms apart; the coin is drawn, gold-500 with a gold-300 face), and the goal on the pile does one backward loop (1.5s: crouch, up and over, squashed landing) with a roar if it is a dragon. It pays the same crystals as any round.
- **Goal ready:** the meter is full and the one gold button is "Zum Ei!" (the egg wobbles) or "Zu Funkel!" ("Funkel ist satt und will wachsen!"). No second way out: the ready egg and the grown dragon also wait on Home.

### Growing
The same three-beat stage as the hatch, with the dragon on its own hoard (the summary's pile). **Full:** "Funkel ist satt!" over the dragon at its old size (idle), "Tipp auf Funkel!" in gold-300 with a read-aloud button beside it (it reads the name-free "Dein Drache ist satt! Tipp auf deinen Drachen!": clips are made at build time, the name is the child's; the hello beat's button by the stage name reads "Dein Drache ist gewachsen!"). **Grow:** the tap swells the old picture to the new stage's size from the same ground line (900ms, ease-settle with its small overshoot), lit gold from below by a soft gold-300 drop shadow, with the sparkling whoosh. **Hello:** the new stage's picture takes over at the same size (happy) as the gold light settles away; "Funkel ist gewachsen!" with the stage name under it, or, fully grown, "Funkel ist groß und hat ein Ei gefunden!" while the next egg rolls in beside its feet. Then the opened land rises in, the same reveal as the hatch's last beat, and the gold "Zur Grotte". The growth is saved before this screen (`pendingGrowth`), so closing the app brings it back. iPad landscape: art left, words and button right, like the round summary.

### Drachenflug (Part 6b)
When a dragon is fully grown and there is an egg left to find, the hello beat of Growing ends in the gold "Losfliegen!" instead of the grotto. The flight is the one full-screen scene without a plaque or a pile: the child's dragon flies to the right through the sea grotto, and the grotto moves past it.
- **Depth:** the painted grotto wall drifts far behind; rocks, kelp and a wreck pass at under half the dragon's speed; jellyfish hang close to its path; dark shapes of rock rush past in front. Warm light rises from the floor only (The Light From Below Rule holds here too). Every length is a share of the screen height, so the scene is the same on a phone and on an iPad in either posture.
- **The dragon** (its flying picture, looking right; a quarter to half the screen wide) follows the finger from just behind it, so the finger never covers it. It leans into climbs and dives (up to 16°) and its body rides the wing beat (620ms). With no finger down it glides on by itself in a slow wave. Soft limits keep it out of roof and floor: nothing can be hit, lost or missed, and there is no score and no clock.
- **Along the way:** a jellyfish the dragon passes lights up and stays lit (tq-100, a soft tq-300 glow, a clink that rises a step with each one). Bubbles trail from the tail (the same bubble as the Home tap; sparkle stays for right answers).
- **Take-off (first flight to an egg only):** after "Losfliegen!" a 4 s clip fills the screen: seen through the dragon's eyes, the grotto wall of every screen falls away and a crystal tunnel rushes past with streams of bubbles. No dragon in it, so it is the same for all twelve; landscape and portrait versions. It cuts straight to the flight. A replay from the card starts in the air.
- **Start:** the dragon comes in from the left with heavy wing beats; a plaque at the bottom says "Zieh mit dem Finger. Dein Drache folgt dir." (read aloud) and fades on the first touch.
- **End (after about 24s):** the grotto slows, a rock ledge with a gold nest comes to rest right of the middle, the egg glowing on it. The dragon sets down beside it on its feet (its happy picture, looking at the egg) with a squashed landing and a roar. "Funkel hat ein Ei gefunden!" in gold-300 at the top, the gold "Weiter" at the bottom. Then Growing's last beat: the dragon on its hoard with the egg at its feet, and the grotto that opened.
- **Again from the card:** "Fliegen!" on a grown dragon's card plays the same flight with an empty nest at the end ("Gut geflogen!", gold "Zu deinen Drachen") and a round close button on the way. Nothing is earned.
- **Reduced motion:** no flight; the scene opens on its end, the dragon standing by the egg.
- **Wing beat:** every dragon has a sprite sheet (`flap/`: up to 24 frames of one real beat, cut from a short generated clip of its flying picture) that plays in steps at the clip's own speed; winged dragons flap, wingless ones swim. The body only rides the beat gently (±2%). If a sheet is ever missing, the still flying picture rides a bigger CSS beat.
- **Art:** each dragon's flying picture (12, all looking right) and the grotto pieces (stalactites, rocks, pillar, kelp, wreck, fish, jellyfish, and the ledge: a rock alcove with a ring of gold as the nest, standing on rock) are generated (`fly/`, `flight/`). Pieces in front of the dragon are the same pictures at 30% brightness. If a picture is ever missing the app falls back to the standing dragon turned right and plain drawn rock.

### Arena (Part 18)
The child's dragon against the Tintenkrake, a wild sea monster. A normal round underneath (same crystals, hints and boxes); the fight is looks only. The monster's world is ink: deep indigo (`--abyss` #12163f, `--abyss-2` #262b6b) with pale turquoise spots. Gold and turquoise stay the only bright materials and belong to the dragon: its blast and the gems it wins.
- **Fighter:** the newest grown dragon (flying picture, wing beat, attack clip), else the newest dragon standing, with a CSS lunge.
- **Intro:** the grotto darkens from the top (1.4s), the monster rises from the deep (1.5s, ease-settle) with the `rise` sound, the dragon flies in from the left. "Die Tintenkrake taucht auf!" in gold-300 with its story line in foam (read aloud), the gold "Kämpfen!", the quiet "Zur Grotte". Slow ink clouds drift behind the monster. iPad landscape: the stage left, the words and buttons right.
- **Fight strip:** replaces the gem track: the dragon (left), ten slots (center), the monster in its idle loop (right). A slot starts as one of the monster's ink drops (abyss-2, ink outline, a tq-100 glint); the won gem arcs into it and knocks the drop out, so the monster's health and the crystals are one track. Phone: two rows of five.
- **Fehlerzauber spell:** the word's picture (when it has one; otherwise the word is read aloud as the task opens), under it the misspelled word on the task plaque in tq-100 letters on an ink blot (abyss, ink outline), each letter a little crooked. Right: the letters fall apart one after another (45ms stagger) and the blot drains away while the cells turn gold.
- **Zauberspruch:** the spell is a sound: the big speaker button sits on the same ink blot and the word is read when the task opens.
- **Satzfalle:** a short sentence in big type (1.7rem; phone 1.35rem); every word is a button. A wrong tap underlines the word with a wavy coral line and nudges it (the hint: "Dieses Wort ist richtig. Such weiter!"); after two, the hidden spell gets a gold ring. Found: the word turns to ink (abyss, tq-100 letters), then the typing step shows the sentence with the spell in a small blot.
- **Block (wrong try):** the monster leans back and raises a translucent ink shield (tq-100 rim) with "Abgewehrt!" under it; the usual hint and its blub. No shake of the task, no harsher sound.
- **Attack moment (every right answer):** a veil of ink drops over the top half of the screen for 1.65s: the dragon's attack clip (rears back, lunges), a gold blast flies across (bigger for a first try, smaller after help), gold rays burst on the monster, which flashes and recoils in its hit clip, and its ink splashes out (`blast` sound). A **critical hit** (first try): "Volltreffer!" pops in gold-300 with an ink stroke, coins and gems burst out, the dragon roars and the grotto shakes once. The moment never blocks the Weiter button.
- **Flee:** after the last item the monster gets dizzy, puffs a big ink cloud and swims off down to the right (`flee`); the ink lifts from the grotto, the dragon cheers with a hop and a roar. "Die Tintenkrake flieht!" (read aloud), gold "Weiter".
- **Summary:** the round summary with a trophy line under the bonus ("Neue Trophäe: die Tintenkrake!"; a later win: "Die Tintenkrake ist wieder geflohen!"). The trophy is a drawn gold cup with a turquoise gem.
- **Home:** the Arena is the last chamber on the path: a dark arch with the monster lurking inside, only its spots and eyes catching the light; locked ("Erst brauchst du einen Drachen.") until the first hatch.
- **Collection:** a "Trophäen" shelf after the niches: each beaten monster on a gold ledge with its cup; one not beaten yet is its shadow on a dashed rock ledge ("Noch nicht besiegt").
- **Art:** the monster still is generated (`boss/`); its idle, hit and flee and every dragon's attack are sprite sheets cut from short generated clips (`arena/`, 16–24 frames, played by a small frame player in `ui/Sprite.tsx`). Blast, rays, splats, shield, coins and the ink clouds are drawn in SVG and CSS, so they follow the answer.
- **Reduced motion:** sprites stand on their first frame, every animation collapses (global rule); words, sounds and the flow stay.

### Arena II: Fangzahn and the big fight (Part 19)
- **Fangzahn:** a giant deep-sea anglerfish. Its world is a bruised plum (`--maw` #1d0f24, `--maw-2` #3d2148) lit by its lure's cold pale green (`--lure` #c8f7d8, `--lure-deep` #6fd3a0); `[data-monster='fangzahn']` swaps `--abyss` for `--maw`, so its ink drops, veils and chamber are plum. Gold and turquoise stay the child's.
- **Home:** a second Arena chamber after the Tintenkrake's, "Tiefsee-Arena / Kampf gegen Fangzahn", open from the first start, Fangzahn lurking in a plum-dark arch.
- **The egg fights:** before the first hatch, the egg being filled stands in for the dragon: it hovers with a gold glow and, on a hit, charges (squeezes, flares bright) and fires the blast. The intro adds "Dein Ei leuchtet und kämpft mit!" in gold-300.
- **Hördiktat task:** on the plaque, the lure: a 4px-ink-outlined bulb (8.6rem; 24dvh on a short screen) in a radial pale-green glow hanging from a bent plum stalk, swaying gently; the word's picture inside. The replay speaker sits beside the bulb. Without a picture the bulb holds the big speaker. Caught (right): the bulb turns gold and pops.
- **Free line:** one rock slate (rock-3, 4px foam-soft outline, 14px corners) instead of cells, letters in foam at up to 2.6rem, a static gold caret. Hint letters wait after the caret as gold ghosts with a dashed gold underline (like a revealed cell). Right: the slate turns gold, the letters pop in turn.
- **Damage stages:** after a third and two thirds of the hits. The monster switches to its hurt loop, desaturates and darkens a step, smoke rises off it, gold cracks burn in; at stage 2 embers rise and it reels. Three armor plates under it on the strip; one breaks per stage.
- **Living monster:** on top of its idle clip the monster swims (`.monster-swim`, individual `translate`/`rotate`/`scale` so it never fights the clip's frames): Fangzahn drifts and noses forward, tilting like a fish (3.6s); the Tintenkrake breathes from its base and sways (3.2s). Hurt it slows and sinks (stage 1: 4.8s, 6% lower; stage 2: 6s, 11% lower, plus the reel). On an iPad (≥900×700) the strip monster is 8.6rem and hangs below the strip, so the movement is visible.
- **Four attacks:** each hit fires the next of four, in turn: **fire** (a flame ball with a forked tail, gold), **lightning** (a zigzag that strikes across at once and flickers, the veil lights up), **crystal** (a cut turquoise lance), **star** (a spinning gold star with dashed streaks). Each glows in its own color (`--fx`), and its impact takes it on: rays, a shock ring (ink-outlined), turquoise crystal shards or small gold stars. A streak of first tries fires a volley: two shots from the second in a row, three from the third, with a bigger flare and a gold "×2", "×3" by the monster (a number, no words). Gold and turquoise stay the child's: every attack uses only them.
- **Hit:** a gold-white flare under the rays, a small grotto shake (critical: the old shake). **Stage break:** bigger flare and rays, ink shards flying, one warm flash over the screen, a hard shake, "Das hat gesessen!" / "Gleich ist es geschafft!" in the crit lettering, `boom` + roar. **Finale (last hit):** five blasts in a chain, five flashes, the monster quakes for 1.6s, the grotto shakes hard for 1.5s, "Super-Treffer!", `mega` then two `boom`s.
- **The prize (win):** when the monster has fled, its treasure bursts out where it was (14 coins and gems arcing up and landing in a loose pile) and the gold cup rises out of a soft gold glow above the pile (`land`, then gem clinks). No ray burst behind it.
- **Gloat (wrong try):** a shorter veil (44dvh) drops; the monster rears up big in its laugh clip with a swelling glow of its eye color and laugh bubbles; `clang` then a villain laugh (three takes in turn, pitched per monster: Fangzahn lower). 1.5s, no words, never over the keyboard, never blocks a tap; the coral hint stays underneath.
- **Reduced motion:** every animation collapses (global rule); the laugh and booms still play. The hit and gloat stay up for their time instead of vanishing at once: the attack's flare and shock ring stand still on the monster with the crit lettering; the prize shows as its end state (cup over the pile).

### Drachenmarkt (Part 22)
Oma Gischt's shop, where the child spends the crystals shown on Home. The last chamber on the grotto path (after the Arenas; a painted cave mouth with a lantern-lit shop inside), and the crystal counter on Home is its other door. iPad portrait is the main posture.
- **Oma Gischt:** a tiny, funny, slightly weird old sea lady who keeps the market and forges the armor (wild white hair with kelp and a hermit crab, huge sea-glass spectacles, fishing-net shawl, smith's hammer). She is alive: an idle loop, and once each a laugh, a hand-over, a kind "not yet" and a forging loop at her anvil (sprite sheets cut from generated clips, one shared crop box so she never jumps; `arena/oma-*`). On the shop front she is never still for long: every 6–9 s one of her moves plays once (a laugh, offering something, a turn at her anvil, the hermit crab making her sneeze, juggling pearls badly, a jig in her boots, a fish from her apron pocket), then she idles again (the parent's ask; a character living, not a call for attention, so the One Blink Rule holds; off while a sheet is open and with reduced motion). She speaks in her own voice (ElevenLabs "Elinor – The Gruff Aunt", two moods); her line sits in a sea-glass speech plaque whose tail points at her, with a read-aloud button (under the text on phones). Shown lines may use the child's name from the profile; spoken ones never do.
- **Three steps, one job each (decided with the parent 2026-12-06):** back walks them in reverse (goods → categories → shop front → the grotto); the top bar always has the back button on the left and the wallet plaque on the right.
  1. **Shop front:** her painted nook in full colour with the EDEKA sign painted into it (`market/portrait-sign`, `market/landscape-sign`: Oma Gischt's homemade version of the supermarket sign, a blue driftwood board, bold yellow letters, the yellow square with the blue E, shells and a starfish; the parent's ask: "in the background, not as a logo in UI"; illustration, so the reserved gelb/blau rule does not apply). The top band stays free for the sign; her greeting in a speech plaque whose tail points down at her, Oma Gischt big in the middle on her warm light (a tap makes her laugh), the wallet just above the one gold button, "Einkaufen". iPad landscape: Oma fills the right half; line and button stack on the left; the wallet stays top right.
  2. **Categories:** the wall slightly dimmed; Oma's strip (her figure beside her line, "Was suchst du denn?"), then three big rows on calm plates: a painted picture in a niche, the name in gold-300 (Rüstung, Hort, Kräfte) and one line under it (Für große Drachen, Für deine Grotte, Feuer, Eis und Blitze).
  3. **Goods:** the wall dimmed and soft; the top bar names the category with its picture; Oma's strip; one calm panel with the goods, scrolling inside itself.
  Normal-size type and targets (at least 2.75rem): the child is 6–7 and reads well; the market is denser than the exercise screens.
- **Depth and grouping (UX pass 2026-12-06):** the painted wall sits behind everything dimmed and softly out of focus (blur 3px, brightness 55%), so Oma Gischt and the goods come forward; Oma stands on a warm pool of light (gold-300, from below), clear of the screen edge. The goods sit in one calm panel (rock-1, Plaque outline and radius). A thing he cannot afford yet shows its price pill dimmed and "noch 30" under it on a dark plate.
- **Shelves:** goods stand in niche arches on a painted rock ledge (`goods/ledge`), names on its dark front face; prices are a number and a gem on a small sea-glass pill; owned things wear the gold rim. **Rüstung:** one ledge per grown dragon, its picture (in the armor it wears) and four step niches: bought steps gold-rimmed, the next one with its price, later ones as dark silhouettes; a step whose picture is not made yet shows the covered armor on Oma's anvil (`goods/forging`). No grown dragon yet: a dashed empty niche and "Erst muss ein Drache groß werden". **Hort:** grouped by spot (Zum Schlafen, Licht, Für die Wand, Für den Boden). **Kräfte:** four painted powers (`goods/power-*`).
- **Buy sheet:** a layer that rises from the bottom (380ms, ease-out) under Oma's strip (beside her pane on iPad landscape), so she, her line and the wallet stay in view; the shelf behind it dims (rock-0 at 72%). Sea-glass with the minted rim, rounded top corners. Everything sits inside it: the title row (the thing's name, the dragon it is for under it, the read-aloud button and a ✕ that closes it), the thing in an arched rock window, and beside it (under it on phones) the price pill and the one gold button: Kaufen, or disabled "Noch 40 Kristalle" with Oma's "Noch nicht genug Kristalle. Bald gehört es dir!", or Aufstellen / Benutzen for owned things. The page's back arrow rests while it is open. Powers get a free preview: the guard (or a grown dragon) breathes it in the window, again on "Noch mal ansehen".
- **Buying (the signature):** the crystals leave the wallet one by one and arc into the thing (520ms each, 90ms apart, a rising gem clink), then the coin cascade. Lair things and powers: Oma laughs, "Bitte schön! Viel Spaß damit!". Armor: the reveal, the plain dragon gives way to the armored one, which settles in (900ms, ease-settle) lit gold, with a roar and Oma's hand-over.
- **Never:** countdowns, sale ribbons, flashing offers, mystery boxes, red.

**Hort-Wächter and the hoard chamber (Part 22):** with a guard or things in their spots the Home scene widens on both sides of the pile and drops the empty band above it (so it renders bigger); without them Home is unchanged. The guard (the grown dragon the child picked on its card, else the newest grown one) stands awake on the right of the pile, facing the hoard (a dragon facing right is mirrored), in the armor it wears, on its bed when there is one. It replaces the sleeping newest dragon beside a filling egg. A tap: a hop, a roar and its breath, a painted stream (`goods/breath-*`) growing out of its mouth (mouth points per dragon in `content/mouths.ts`) and angled down over the gold. Spots: the light (front) and the tall floor thing (back) left of the pile; the bed under the guard and the wall trophy behind its head on the right. A dragon in armor is never shown asleep.

**Dragon cards (Part 22 additions):** a grown dragon's card front and niche show the armor it wears; under the card, quiet text actions "Rüstung anziehen / ablegen" and "Als Wächter wählen" (or "Hält Wache am Hort" in gold-300) wrap in one row; "Fliegen!" stays the gold button.

### Hatching
Three beats on one screen. **Egg:** "Dein Ei wackelt! Gleich schlüpft es." over the wobbling egg (in its dragon's colors); "Tipp auf das Ei!" in gold-300. Tapping it swaps the egg for its two cut shell halves, stacked so they still look whole: the egg rocks hard on its base, then the top half pops up and tumbles away (1.1s). **Name:** "Dein Ei ist geschlüpft!", the baby dragon rises out of the bottom shell (760ms, ease-settle) with the popped top lying tilted beside it, and the name entry below. **Hello:** "Hallo, Funkel!" over the baby in its happy pose, then the newly opened land's cave mouth (with its peek) rising in with "Eine neue Grotte ist offen: Schiffswrack", and the gold "Zur Grotte". A ready egg is saved, so closing the app at any beat comes back to it.

### Feedback lines
A right answer shows one praise line from a short list, in turn, never the same twice in a row. The first hint after a wrong try leads with a warm line from a second list ("Noch nicht ganz.", "Gleich hast du es!") on its own line, then the rule. Both lines are read aloud with the hint.

### Loss moment (Part 21)
A wrong tap in a quiz (Laute, Kurz oder lang, Austernbank's pearls, Walbucht, Flaschenpost, Satzfalle, a wrong *Fertig* in sentence coloring) costs 2 crystals, and the child must see it at once. Chosen with the user 2026-12-06: it plays **at the tapped button**, where the finger and the eyes are, not in the top bar.
- **The chip:** a coral pill with the gem and "−2" (Andika 700, 2.4rem, ink on coral, dark-teal outline, plaque lift). It rises out of the button's top edge, overshoots a little, holds about 1.5 s and fades upward (2 s in all). Coral, never red; it does not blink. Placement: above the button; a word inside a sentence (Satzfalle) gets it a line higher so the sentence stays readable; a full-width button (*Fertig*) gets it centered on itself, so it never sits on another option. Kept 90 px clear of the screen's edges.
- **The crystals:** as many gems as were taken pop out of the button, up and off to both sides, then fall faster and faster past the bottom edge, spinning (1.25 s, fast-slow-fast timing, 110 ms apart). They pass behind the chip, so the number is never hidden. A gem that leaves the hoard falls into the dark: the opposite of the right answer's gem, which arcs up into the track.
- **The pane:** the coral hint pane leads with the loss line ("Das kostet zwei Kristalle.", with a small inline gem) instead of the warm opener, then the usual tip. Both are read aloud from the pane's speaker; the narrator says the loss line at once on the tap.
- **Nothing to take** (an empty goal): no chip, no gems, the "blub"; the pane says "Lies genau, sonst kostet es Kristalle."
- **Round summary:** under "+… Kristalle für deinen Schatz" and the round bonus, a coral 700 line "−4 Kristalle verloren", only when something was lost.
- **Reduced motion:** the chip stands still above the button for its 2 s; no gems fly. The pane and the line stay.

### Drawn art and illustration
Two kinds of art share one look (dark-teal ink outline, light from below):
- **Drawn (inline SVG, `src/ui/art.tsx`):** only small UI pieces that must stay crisp: the slot gems of the progress track and the egg meter, the carved egg slots of dragons still to find, the lock, and the icons (one stroke family on a 24-unit grid, 2.6 stroke width, round caps and joins, `currentColor`).
- **Generated (WebP in `public/img`, made by `npm run images`, looked up through `src/ui/images.ts`):** 112 word pictures, 12 dragons × 3 stages × 3 moods, 12 eggs, their cut shell halves, 5 land chambers, a world map, and the painted world pieces (2026-11-04, replacing the drawn ones): the hoard in 4 sizes, the gem, 5 cave entrances and the grotto wall (portrait and landscape). A test (`images.test.ts`) fails if any picture the app can ask for is missing. Provenance per file in `src/content/image-sources.json`; licenses in ASSETS.md.

**Painted world pieces:**
- **Grotto wall:** the background of every screen (`--backdrop`, portrait or landscape by orientation, `cover`, anchored at the bottom), over rock-1 while it loads. Generated with the rock tokens as its only palette and calmed a little in the build (`-modulate 82,90`), so light text stays readable. Words straight on the rock get a soft dark halo (blurred text-shadow, never an outline).
- **Hoard:** one painted heap in 4 sizes, all the same width, so a bigger pile is taller. Home picks the size from the crystal total (`size` = crystals / 1000), the round summary shows a big one. Exercise screens have no pile (removed 2026-11-05 to give the task the room). The sleeping dragon sinks into the heap with its own bit of gold, so they read as one pile. Earned gems land on the mound's curve (`surface()` in art.tsx), half sunk into the coins.
- **Gem:** the painted gem is the crystal the child earns: the counter, the flying gem, the gems dropping onto the reward pile, the "right" feedback pane and the inline gem in the reward line. The progress track and egg meter keep the drawn slot gems.
- **Cave entrances:** each land is a painted stone arch with its chamber inside (6rem on the path, 7rem when a land opens). A locked land shows the same arch at 35% brightness behind a drawn lock.

**Where each picture appears:**
- **Word picture:** on the task plaque, square (6.5rem; 4.9rem on phones; 9.5rem on iPad portrait; 7.5rem on iPad landscape), with a soft drop shadow so it sits on the glass. Its alt text never gives the answer away ("Bild", except in Mehrzahl, where the word is shown anyway).
- **Home:** the goal lies on the hoard. While a dragon is fed, that dragon sleeps there (sleeping mood, sized by stage, breathing, "z z" near its head). While the next egg fills, the newest dragon sleeps a little to the left and the egg (smaller) leans against it in front. Once a dragon is grown, the Hort-Wächter (Part 22) stands awake beside the hoard instead and the egg lies alone on the pile. Before the first hatch the egg lies there alone, and the caption says "Dein Ei liegt auf …". Welcome shows the child's first egg on a small hoard.
- **Exercises:** no dragon and no pile. The screen belongs to the task; the gem flying into the progress track is the reward for a right answer (decided 2026-11-04, pile removed 2026-11-05).
- **Round summary:** the goal only: the egg in its dragon's colors, or the dragon being fed in its happy mood.
- **Grow:** the old stage (idle, then happy while it swells), then the new stage in its happy mood.
- **Collection:** each dragon in idle mood at its stage; the egg in progress in its colors; the rest stay carved slots.
- **Hatch:** egg, then the two shell halves, then the baby (idle while naming, happy when greeted).
- **Lands:** each land's painted cave entrance, darkened behind a lock while closed.

**Which egg:** the egg always shows the dragon that will hatch from it (`eggKind` in rewards.ts). Eggs hatch in roster order (the seven land dragons first, in land order), so this is the same whatever land is played; a test guards it.

**Image style prompt (Part 7, reuse verbatim for every AI image):**

> Children's picture-book illustration for a German spelling game. Friendly, rounded shapes, thick dark-teal outlines (#05262c), flat color with soft gouache texture. Palette: turquoise scales (#17a39c, #3fd3c6), warm amber gold (#e2a23c, #f7c86e), pale sea-glass (#e6f6f2), small coral accents (#ff8a6b). Gentle warm light from below as if lit by treasure. Single subject, centered, full figure, no text, no letters, transparent background. Cute, calm, never scary.

Per-asset notes to add after the style block:
- **Word pictures:** one object each.
- **Dragons:** a powerful, majestic dragon, the hero of an adventure for a boy who loves dragons: horns, claws, wings, sea-fin ears, fierce determined eyes, a confident grin with small fangs. Never cute, chubby or toy-like; never gory. Every dragon has its own main color, build and one signature feature (`src/content/picture-prompts.ts` › DRAGON_LOOKS), so the twelve are told apart at a glance. For dragons the style block's palette line is replaced by the dragon's own colors, "Friendly, rounded shapes" becomes "Bold, dynamic shapes" and "Cute, calm, never scary" becomes "Heroic and exciting, never gory"; the dark-teal outline, gouache texture and warm light from below stay, so they read as one family. Only the hatchling stage may be baby-like.
- **Eggs:** made from the dragon's reference picture, in that dragon's colors and pattern with a few gold spots. The shell halves are not generated: the build cuts the picked egg along an inked zigzag, so they always fit.

### Motion vocabulary
Motion has weight and settles. Two easings: `ease-out` (cubic-bezier(0.16, 1, 0.3, 1)) for arrivals and presses, and `ease-settle` (cubic-bezier(0.34, 1.4, 0.64, 1)), which overshoots a little before settling.
- **Right answer:** a gem arcs with weight from the answer up into its slot in the progress track (900ms along a curved path, swelling then shrinking). The slot fills when it lands, with a settle drop (520ms). The cells turn gold and pop one after another (520ms, 60ms stagger, ease-settle). The "right" pane rises in. Sparkle appears only on a right answer.
- **Almost right** (for example a lowercase noun): the cells get a gentle sideways nudge (420ms, 8px), a coral "Fast!" pane rises in, and the offending cell is flagged.
- **Wrong:** the same nudge, then graded hint panes, one more per attempt: the rule, then the start of the word revealed, then the full answer to copy.
- **Reward:** the round's crystals drop one by one onto the pile (700ms each, 140ms apart).
- **Egg:** before hatching, the egg wobbles (2.4s loop, rocking on its base). On the tap it rocks hard and its top half pops off; the baby rises out of the bottom half. (The blink for a new egg is defined, `.egg-new`, but not used: the wobble already says "ready".)
- **Idle:** the sleeping dragon on Home breathes (4.2s, 2.5% vertical scale, from its base) and its "z z" drifts.
- **Tap the dragon (Home):** the whole hoard is one button. Wake: a squash from the base (520ms, ease-settle) while the sleeping picture swaps to idle and the "z z" fades. Then it hops into its happy pose: crouch, jump (8% of its height), squashed landing that settles (560ms), lit gold from below (the grow moment's gold-300 drop shadow) and a short stream of bubbles from its head (tq-100 rings with a foam highlight, rising and swaying, 1.9s). Each further tap is another hop; every third a big one (16%, tilted 4°, 760ms) with a roar, and an egg beside it rocks. 3s after the last tap it goes idle, 0.9s later back to sleep with a small settle, and the breathing resumes. Pictures swap in 140ms inside the squash, so two silhouettes never ghost. Bubbles, not sparkle: sparkle stays for right answers. A lone egg on the hoard rocks once with its knock.
- **Almost-full egg:** from 90% of its goal the egg twitches (a small rock, every 5.5s). It is an egg asking for attention, which only an egg may do.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, every animation and transition collapses to 1ms and runs once. Tapping the dragon still swaps its moods, light and sound, without hops or bubbles.

**The One Blink Rule.** Only an egg may ask for attention (a new egg may blink, an almost-full one twitches). Nothing else flashes, pulses for attention or loops for emphasis.

### Sound
Short effects made with ElevenLabs sound effects (`npm run sfx`, prompts in `scripts/gen-sfx.ts`), bundled as mono MP3 in `public/sfx/` and played with Web Audio, so they start at once and work offline. Loudness is normalized per effect: frequent sounds sit low, ambience lowest.
- **Soft, for frequent moments:** a glassy chime on a right answer, a light clink when the gem lands on the hoard, a short wooden click on every key.
- **Key click:** synthesized, not generated (`npm run click`, `scripts/gen-click.ts`): a 4 ms noise tick plus a falling 820→560 Hz wooden tock, 45 ms, peak about -10 dBFS. Bundled as WAV because MP3 padding delays the attack. Each press shifts the pitch by up to ±6% so fast typing stays alive. (The first ElevenLabs tick, 0.5 s of soft noise without an attack, was dropped on 2026-11-04 as irritating.)
- **Cartoon, for rare moments:** a round "blub" with the first hint, a coin cascade with a slide whistle at the round summary, a knock on every second rock of the ready egg, an eggshell crack with a baby-dragon hiccup on the hatch tap, a sparkling whoosh when entering a land. Tapping the dragon on Home: a warm snort with bubbles on waking and every hop, a short proud roar on every third (cool, never cute); pitched up for a smaller dragon (hatchling 1.3×, young 1.12×).
- **Atmosphere (music):** a lively dragon-adventure loop (ElevenLabs Music, `npm run music`, `scripts/gen-music.ts`; 69.7 s seamless, stereo 96 kbps, -27 LUFS, about 7 dB under the voice) with the grotto's water at half level underneath. Heroic D-dorian theme lifting into a major chorus, ~105 BPM: galloping strings like wingbeats, big drums, horns on the tune. Cool, never cute, never ambient-sleepy. Plays only on Home and the round reward, never in an exercise; off by default. Fades in over 1.5 s once loaded, out over 0.6 s; dips to 30% while the voice talks and comes back over 0.6 s. Reward → Home keeps it going. (The dragon's snore was dropped with the music: a sleeping beast does not fit a ride.)
- **Drachenflug:** the music plays at full level for the whole flight, also when the Musik switch is off (Töne off still silences it): the theme was written as a dragon ride, and this is the ride. Take-off: three heavy wing beats and a whoosh (`wings`). Each jellyfish: the gem clink, a step higher each time. Landing: the land whoosh, then the roar.
- **Switches:** two round buttons next to the crystal counter on Home: Töne (speaker; crossed speaker when off) and Musik (two beamed notes, shown only while Töne is on). Off is clouded glass with soft ink. The voice is never muted by them.
- A wrong answer never gets a harsh sound; only the hint's "blub". The one exception is the Arena (Part 19): there the *monster* gloats with a cartoon villain laugh and a shield clang; the task itself still stays calm and kind.
- **Loss (Part 21):** a wrong tap in a quiz that costs crystals plays `lose` instead of the "blub": two small glass crystals slipping off the pile and tumbling away down rocks, a short falling run of clinks ending in a soft plop into deep water. Clear that something is gone, never harsh.

## Do's and Don'ts

### Do:
- **Do** put the reading surface on sea-glass plaques (glass with ink text, a 4px ink outline and 22px corners).
- **Do** keep gold amber-leaning (gold-500, gold-300) so it can never be confused with the school's gelb.
- **Do** keep the light coming from below: the grotto wall is dark at the top and lit by the hoard.
- **Do** draw gems as cut, faceted shapes with an ink outline and a small glint.
- **Do** give the screen one full-width gold coin button for its main action, at thumb height.
- **Do** use coral and coral-100 for every "almost" and "wrong" state, with graded help.
- **Do** honor reduced motion and keep the overshoot settle easing for arrivals.
- **Do** reuse the image style prompt verbatim for every generated image.

### Don't:
- **Don't** use legend gelb, grün or blau anywhere except to mark Selbstlaut, Zwielaut and Umlaut.
- **Don't** use red, or any harsh sound or motion, for a mistake. (Arena only: the monster may gloat, never the task UI, and never with words.)
- **Don't** make anything blink except a new egg.
- **Don't** use hard offset shadows. Every shadow is blurred.
- **Don't** draw glossy blob gems or unoutlined art.
- **Don't** use any typeface other than Andika, or any weight other than 400 or 700.
- **Don't** add small eyebrow labels or kickers above headings. Text for the child stays short and plain.
- **Don't** fall back to the learning-app default of round level bubbles in a zigzag with a green button.
