// Seed content for v1 (plan/v1-05-content.md): about 190 Klasse 2 items across the five exercises.
// Our own word picks of common Klasse 2 vocabulary, aimed at the child's known mistakes
// (umlaut plurals, ü/ö/i). Answers that can be derived (Laute classes, sentence colorings)
// are computed, so they can't drift from the checking rules. Checked by seed.test.ts.
//
// Tags put items first in a fresh pool (leitner.ts › PRIORITY):
//   missed-on-test  wrong on the school test
//   umlaut-plural   the plural changes a, o, u, au to ä, ö, ü, äu

import type { ExerciseType, Item, WordKind } from '../engine/types.ts'
import { lauteCode, lautOf, umlautChange } from '../engine/words.ts'

const SLUG: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[äöüß]/g, (c) => SLUG[c])
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const MISSED = 'missed-on-test'

const make = (type: ExerciseType, id: string, prompt: string, answer: string, extra: Partial<Item> = {}): Item => ({
  id,
  type,
  prompt,
  answer,
  source: 'seed',
  active: true,
  ...extra,
})

// ---------------------------------------------------------------------------------------------
// 1. Selbstlaute, Zwielaute, Umlaute

/** Mode A: one letter or group; the answer is its class. */
const sound = (group: string) => make('laute', `lt-${slug(group)}`, group, lautOf(group)!)

/**
 * Mode B (school-test style): a short sentence to color. Avoid words where two vowels meet
 * without forming a Zwielaut (Museum, geimpft): the coloring would count them as one.
 */
const sentence = (text: string) => make('laute', `lz-${slug(text).split('-').slice(0, 3).join('-')}`, text, lauteCode(text))

const LAUTE: Item[] = [
  ...['a', 'e', 'i', 'o', 'u', 'ä', 'ö', 'ü', 'au', 'ei', 'eu', 'äu', 'ai'].map(sound),
  ...[
    'Die Maus isst Käse.',
    'Im Garten blüht ein Baum.',
    'Der Bär läuft heute weit.',
    'Mein Hund bellt laut.',
    'Die Eule schläft am Tag.',
    'Oma backt einen Kuchen.',
    'Der Kaiser hat eine Krone.',
    'Wir spielen mit dem Ball.',
    'Die Möwe fliegt über das Meer.',
    'Im Ofen brennt ein Feuer.',
    'Der Igel schläft im Laub.',
    'Mein Freund hat ein Boot.',
    'Die Kühe stehen auf der Wiese.',
    'Das Eis ist süß.',
    'Der Fuchs läuft in den Wald.',
    'Am Abend leuchten die Sterne.',
    'Die Bäume sind grün.',
    'Das Brot liegt auf dem Teller.',
    'Der Löwe hat eine Mähne.',
    'Ein Hai schwimmt im Meer.',
  ].map(sentence),
]

// ---------------------------------------------------------------------------------------------
// 2. Einzahl und Mehrzahl. The rule hint ("Aus u wird ü.") comes from the vowel change.

/** Plural traps: the singular already has ä, ö or ü. */
const KEEP = 'Das Wort hat schon ä, ö oder ü. Das bleibt so.'

const plural = (prompt: string, answer: string, extra: Partial<Item> = {}) => {
  const tags = [...(umlautChange(prompt, answer) ? ['umlaut-plural'] : []), ...(extra.tags ?? [])]
  const noun = slug(prompt.split(' ')[1])
  return make('mehrzahl', `mz-${noun}`, prompt, answer, { image: noun, ...extra, tags })
}

const MEHRZAHL: Item[] = [
  // Wrong on the school test (the child wrote Hauten, Lausen, Korben, Wanden).
  plural('der Hut', 'Hüte', { tags: [MISSED] }),
  plural('die Laus', 'Läuse', { tags: [MISSED] }),
  plural('der Korb', 'Körbe', { tags: [MISSED] }),
  plural('die Wand', 'Wände', { tags: [MISSED] }),
  // Umlaut plurals.
  plural('der Ball', 'Bälle'),
  plural('der Baum', 'Bäume'),
  plural('das Haus', 'Häuser'),
  plural('die Maus', 'Mäuse'),
  plural('der Topf', 'Töpfe'),
  plural('der Zahn', 'Zähne'),
  plural('der Stuhl', 'Stühle'),
  plural('der Fuß', 'Füße'),
  plural('die Hand', 'Hände'),
  plural('der Kopf', 'Köpfe'),
  plural('der Fuchs', 'Füchse'),
  plural('der Zug', 'Züge'),
  plural('die Kuh', 'Kühe'),
  plural('die Gans', 'Gänse'),
  plural('die Wurst', 'Würste'),
  plural('das Buch', 'Bücher'),
  plural('das Glas', 'Gläser'),
  plural('das Rad', 'Räder'),
  plural('der Frosch', 'Frösche'),
  plural('der Turm', 'Türme'),
  plural('der Apfel', 'Äpfel'),
  plural('der Vogel', 'Vögel'),
  plural('der Zaun', 'Zäune'),
  plural('die Nuss', 'Nüsse'),
  plural('der Bauch', 'Bäuche'),
  plural('der Wolf', 'Wölfe'),
  plural('der Mann', 'Männer'),
  plural('das Dach', 'Dächer'),
  plural('das Blatt', 'Blätter'),
  // Traps: ä/ö/ü is already there and stays; only the ending is added.
  plural('der Bär', 'Bären', { hint: KEEP }),
  plural('die Tür', 'Türen', { hint: KEEP }),
  // Plurals without a vowel change, so the child learns to check, not to always add dots.
  plural('die Katze', 'Katzen'),
  plural('das Auto', 'Autos'),
  plural('der Hund', 'Hunde'),
  plural('der Fisch', 'Fische'),
  plural('die Blume', 'Blumen'),
  plural('der Tisch', 'Tische'),
  plural('der Schuh', 'Schuhe'),
  plural('das Ei', 'Eier'),
  plural('das Kind', 'Kinder'),
  plural('das Bett', 'Betten'),
  plural('die Hose', 'Hosen'),
  plural('das Pferd', 'Pferde'),
  plural('das Schaf', 'Schafe'),
  plural('die Uhr', 'Uhren'),
]

// ---------------------------------------------------------------------------------------------
// 2a. Austernbank (Part 15): does the vowel get two dots, then type the plural. Mehrzahl nouns
// with an a, o, u or au to decide on (no ä/ö/ü traps: there is nothing to decide). About a
// third keep their vowel, so the child checks instead of always adding dots.

const pearls = (prompt: string, answer: string, extra: Partial<Item> = {}) => {
  const tags = [...(umlautChange(prompt, answer) ? ['umlaut-plural'] : []), ...(extra.tags ?? [])]
  const noun = slug(prompt.split(' ')[1])
  return make('umlaut', `ub-${noun}`, prompt, answer, { image: noun, ...extra, tags })
}

const AUSTERNBANK: Item[] = [
  pearls('der Hut', 'Hüte', { tags: [MISSED] }),
  pearls('die Laus', 'Läuse', { tags: [MISSED] }),
  pearls('der Korb', 'Körbe', { tags: [MISSED] }),
  pearls('die Wand', 'Wände', { tags: [MISSED] }),
  pearls('der Ball', 'Bälle'),
  pearls('der Baum', 'Bäume'),
  pearls('das Haus', 'Häuser'),
  pearls('die Maus', 'Mäuse'),
  pearls('der Topf', 'Töpfe'),
  pearls('der Zahn', 'Zähne'),
  pearls('der Stuhl', 'Stühle'),
  pearls('der Fuß', 'Füße'),
  pearls('die Hand', 'Hände'),
  pearls('der Kopf', 'Köpfe'),
  pearls('der Zug', 'Züge'),
  pearls('der Frosch', 'Frösche'),
  pearls('der Turm', 'Türme'),
  pearls('der Bauch', 'Bäuche'),
  pearls('das Dach', 'Dächer'),
  pearls('das Glas', 'Gläser'),
  // The vowel stays.
  pearls('der Hund', 'Hunde'),
  pearls('der Schuh', 'Schuhe'),
  pearls('das Auto', 'Autos'),
  pearls('das Schaf', 'Schafe'),
  pearls('die Uhr', 'Uhren'),
  pearls('die Katze', 'Katzen'),
  pearls('die Blume', 'Blumen'),
  pearls('die Hose', 'Hosen'),
]

// ---------------------------------------------------------------------------------------------
// 2b. Strudel (Part 15): plural → singular, "Wände kommt von Wand". The picture shows many.

const back = (plural: string, article: 'der' | 'die' | 'das', singular: string, extra: Partial<Item> = {}) => {
  const noun = slug(singular)
  const item = make('einzahl', `ez-${noun}`, `die ${plural}`, singular, { image: `${noun}-viele`, article, ...extra })
  return { ...item, tags: [...(umlautChange(singular, plural) ? ['umlaut-plural'] : []), ...(extra.tags ?? [])] }
}

const STRUDEL: Item[] = [
  back('Wände', 'die', 'Wand', { tags: [MISSED] }),
  back('Hüte', 'der', 'Hut', { tags: [MISSED] }),
  back('Läuse', 'die', 'Laus', { tags: [MISSED] }),
  back('Körbe', 'der', 'Korb', { tags: [MISSED] }),
  back('Bäume', 'der', 'Baum'),
  back('Häuser', 'das', 'Haus'),
  back('Mäuse', 'die', 'Maus'),
  back('Zähne', 'der', 'Zahn'),
  back('Hände', 'die', 'Hand'),
  back('Füße', 'der', 'Fuß'),
  back('Gläser', 'das', 'Glas'),
  back('Räder', 'das', 'Rad'),
  back('Äpfel', 'der', 'Apfel'),
  back('Vögel', 'der', 'Vogel'),
  back('Dächer', 'das', 'Dach'),
  back('Blätter', 'das', 'Blatt'),
  back('Züge', 'der', 'Zug'),
  back('Töpfe', 'der', 'Topf'),
  // No vowel change: the child still has to think, not just take dots away.
  back('Hunde', 'der', 'Hund'),
  back('Fische', 'der', 'Fisch'),
  back('Kinder', 'das', 'Kind'),
  back('Katzen', 'die', 'Katze'),
  back('Blumen', 'die', 'Blume'),
]

// ---------------------------------------------------------------------------------------------
// 2c. Walbucht (Part 16): groß oder klein? Short words alone; nouns without their article (it
// would give the answer away). No words that are common in both kinds (essen/Essen), and not the
// words groß and klein themselves.

const word = (kind: WordKind) => (w: string) =>
  make('gross', `gk-${slug(w)}`, w, kind === 'Nomen' ? 'groß' : 'klein', { kind })

const WALBUCHT: Item[] = [
  ...['Hund', 'Ball', 'Baum', 'Haus', 'Fisch', 'Tisch', 'Mond', 'Brot', 'Hand', 'Buch', 'Wal', 'Nest', 'Igel', 'Eule'].map(word('Nomen')),
  ...['lachen', 'singen', 'malen', 'rennen', 'springen', 'schwimmen', 'rufen', 'bauen'].map(word('Verb')),
  ...['rot', 'alt', 'kalt', 'warm', 'schnell', 'nass', 'süß', 'wild', 'leise'].map(word('Adjektiv')),
]

// ---------------------------------------------------------------------------------------------
// 3. Fehlende Buchstaben: one vowel/umlaut or a group (ie, ei, ai, au, eu, äu). Picture + audio
// tell the word. Avoid gaps that make another word the child knows (B_ch: Bauch/Buch/Bach).

/** ai sounds like ei; the child has to know these words. */
const AI = 'Ein Merkwort: Es klingt wie ei, aber man schreibt es anders.'

const gap = (prompt: string, answer: string, extra: Partial<Item> = {}) => {
  const word = slug(prompt.replace('_', answer))
  return make('luecke', `lu-${word}`, prompt, answer, { image: word, ...extra })
}

const LUECKE: Item[] = [
  // Wrong on the school test.
  gap('M_tze', 'ü', { tags: [MISSED] }),
  gap('B_rne', 'i', { tags: [MISSED] }),
  gap('K_rsche', 'i', { tags: [MISSED] }),
  gap('K_nig', 'ö', { tags: [MISSED] }),
  // ü
  gap('B_rste', 'ü'),
  gap('K_rbis', 'ü'),
  gap('Sch_ssel', 'ü'),
  gap('K_che', 'ü'),
  gap('Br_cke', 'ü'),
  gap('M_cke', 'ü'),
  gap('Fl_gel', 'ü'),
  gap('Gem_se', 'ü'),
  // ö
  gap('L_we', 'ö'),
  gap('V_gel', 'ö', { hint: 'Ein Vogel, viele Vögel: Aus o wird ö.' }),
  gap('M_hre', 'ö'),
  gap('L_ffel', 'ö'),
  gap('Br_tchen', 'ö', { hint: 'Brötchen kommt von Brot: Aus o wird ö.' }),
  gap('M_we', 'ö'),
  // ä
  gap('K_se', 'ä'),
  gap('K_fer', 'ä'),
  gap('Z_hne', 'ä', { hint: 'Ein Zahn, viele Zähne: Aus a wird ä.' }),
  gap('M_dchen', 'ä'),
  // i
  gap('M_lch', 'i'),
  gap('P_lz', 'i'),
  gap('F_sch', 'i'),
  gap('K_nd', 'i'),
  gap('Z_rkus', 'i'),
  // ie, ei, au, eu, äu
  gap('Z_ge', 'ie'),
  gap('Sp_gel', 'ie'),
  gap('Br_f', 'ie'),
  gap('Kl_d', 'ei'),
  gap('G_ge', 'ei'),
  gap('S_fe', 'ei'),
  gap('H_s', 'au'),
  gap('B_m', 'au'),
  gap('Z_n', 'au'),
  gap('Fr_nd', 'eu'),
  gap('F_er', 'eu'),
  gap('T_fel', 'eu'),
  // ai: few words, learned by heart. H_ could also be Heu: the picture and the spoken word decide (decided 2026-11-04).
  gap('K_ser', 'ai', { hint: AI }),
  gap('H_', 'ai', { hint: AI }),
  gap('B_me', 'äu', { hint: 'Ein Baum, viele Bäume: Aus au wird äu.' }),
  gap('M_se', 'äu', { hint: 'Eine Maus, viele Mäuse: Aus au wird äu.' }),
  gap('H_ser', 'äu', { hint: 'Ein Haus, viele Häuser: Aus au wird äu.' }),
]

// ---------------------------------------------------------------------------------------------
// 4. Kurze und lange Selbstlaute: clear pairs first, then single words. The target vowel is
// the first vowel (or ie / doubled vowel), see words.ts › targetVowel.

const DOUBLE = 'Danach kommen zwei gleiche Mitlaute. Dann ist der Selbstlaut kurz.'
const TZ = 'Vor tz ist der Selbstlaut kurz.'
const CK = 'Vor ck ist der Selbstlaut kurz.'
const DEHN_H = 'Ein h nach dem Selbstlaut macht ihn lang.'
const IE = 'ie ist immer lang.'
const DOUBLE_VOWEL = 'Zwei gleiche Selbstlaute sind lang.'

const shortLong = (word: string, answer: 'kurz' | 'lang', hint?: string) =>
  make('kurzlang', `kl-${slug(word)}`, word, answer, hint ? { hint } : {})

const KURZLANG: Item[] = [
  shortLong('Ofen', 'lang'),
  shortLong('offen', 'kurz', DOUBLE),
  shortLong('Hüte', 'lang'),
  shortLong('Hütte', 'kurz', DOUBLE),
  shortLong('Beet', 'lang', DOUBLE_VOWEL),
  shortLong('Bett', 'kurz', DOUBLE),
  shortLong('Schal', 'lang'),
  shortLong('Schall', 'kurz', DOUBLE),
  shortLong('Miete', 'lang', IE),
  shortLong('Mitte', 'kurz', DOUBLE),
  shortLong('Kahn', 'lang', DEHN_H),
  shortLong('kann', 'kurz', DOUBLE),
  shortLong('Stiel', 'lang', IE),
  shortLong('still', 'kurz', DOUBLE),
  shortLong('Schaf', 'lang'),
  shortLong('Ball', 'kurz', DOUBLE),
  shortLong('Hose', 'lang'),
  shortLong('Fisch', 'kurz'),
  shortLong('Mund', 'kurz'),
  shortLong('Biene', 'lang', IE),
  shortLong('Tisch', 'kurz'),
  shortLong('Rose', 'lang'),
  shortLong('Nase', 'lang'),
  shortLong('Sonne', 'kurz', DOUBLE),
  shortLong('Mond', 'lang'),
  shortLong('Katze', 'kurz', TZ),
  shortLong('Brot', 'lang'),
  shortLong('Kamm', 'kurz', DOUBLE),
  shortLong('Zahn', 'lang', DEHN_H),
  shortLong('Hund', 'kurz'),
  shortLong('Jacke', 'kurz', CK),
  shortLong('Decke', 'kurz', CK),
  shortLong('Zoo', 'lang', DOUBLE_VOWEL),
  shortLong('Haar', 'lang', DOUBLE_VOWEL),
  shortLong('Bahn', 'lang', DEHN_H),
  shortLong('Huhn', 'lang', DEHN_H),
]

// ---------------------------------------------------------------------------------------------
// 5. Wörter mit ie: picturable words; the child types the whole word. Short-i words are mixed in,
// so the child has to choose: long i → ie, short i → i (decided 2026-11-04). Both share the
// exercise's rule hint (strings.ts › DEFAULT_HINT.ie), which names both and gives neither away.

/** Words without a clear picture are listened to instead (Typed.tsx › listenFirst). */
const NO_PICTURE = new Set(['vier'])
const ieItem = (word: string, extra: Partial<Item> = {}) =>
  make('ie', `ie-${slug(word)}`, word, word, { ...(NO_PICTURE.has(word) ? {} : { image: slug(word) }), ...extra })
const ie = (word: string) => ieItem(word)
const shortI = (word: string) => ieItem(word, { tags: ['short-i'] })

const IE_WORDS: Item[] = [
  ...[
    'Biene',
    'Brief',
    'Ziege',
    'Spiegel',
    'Tier',
    'Fliege',
    'Wiese',
    'Riese',
    'Knie',
    'Sieb',
    'Stiefel',
    'Papier',
    'Klavier',
    'Zwiebel',
    'Stier',
    'Gießkanne',
    'Riesenrad',
    'Radiergummi',
    'Fliegenpilz',
    'vier',
  ].map(ie),
  ...['Fisch', 'Kissen', 'Brille', 'Pinsel', 'Ritter', 'Schiff', 'Finger', 'Kind', 'Zimmer', 'Insel'].map(shortI),
]

// ---------------------------------------------------------------------------------------------
// 9. Flaschenpost (Sätze lesen, Part 17): the school's reading-test formats, our own sentences.
//   Wort wählen: a sentence with a gap and two look-alike words; only one makes sense.
//   Ende finden: a picture and a sentence start; three endings fit the words, only one the picture.

const pickWord = (sentence: string, right: string, wrong: string) =>
  make('lesen', `lw-${slug(right)}`, sentence, right, { options: [right, wrong] })

const pickEnd = (id: string, start: string, right: string, ...wrong: string[]) =>
  make('lesen', `le-${id}`, start, right, { options: [right, ...wrong], image: `satz-${id}` })

// Words come from the child's school word list (given by the parent 2026-11-29), many of them
// look-alike pairs from that list (Mutter / Butter, Klinke / Klinge, Engel / Enkel).
const LESEN: Item[] = [
  pickWord('Ich esse die Suppe mit dem _.', 'Löffel', 'Koffer'),
  pickWord('Mama kocht eine _ mit Zwiebeln.', 'Suppe', 'Puppe'),
  pickWord('Die Tochter spielt mit ihrer _.', 'Puppe', 'Suppe'),
  pickWord('Auf dem Brot ist _.', 'Butter', 'Mutter'),
  pickWord('Meine _ trinkt gern Milch.', 'Mutter', 'Butter'),
  pickWord('Im Garten wächst eine grüne _.', 'Hecke', 'Decke'),
  pickWord('Die _ kriecht über die Straße.', 'Schnecke', 'Decke'),
  pickWord('Ich drücke die _ und gehe ins Zimmer.', 'Klinke', 'Klinge'),
  pickWord('Am Christbaum hängt ein goldener _.', 'Engel', 'Enkel'),
  pickWord('Opa sitzt im Park auf einer _.', 'Bank', 'Dank'),
  pickWord('Die Katze fängt eine _.', 'Maus', 'Haus'),
  pickWord('Im Kamin brennt ein warmes _.', 'Feuer', 'Feier'),
  pickWord('Am Himmel scheint die _.', 'Sonne', 'Tonne'),
  pickWord('Ich trinke ein Glas _.', 'Wasser', 'Wetter'),
  pickWord('Papa steigt auf die _.', 'Leiter', 'Reiter'),
  pickWord('In der Schule singen wir im _.', 'Chor', 'Ohr'),
  pickWord('Wir machen mit dem Zug eine lange _.', 'Reise', 'Riese'),
  pickWord('Die _ sitzt in der Nacht im Baum.', 'Eule', 'Beule'),
  pickWord('Opa hat keine Haare. Er hat eine _.', 'Glatze', 'Katze'),
  pickWord('Ich wasche mir die Hände mit _.', 'Seife', 'Seite'),
  pickWord('Eine _ hat mich in den Arm gestochen.', 'Mücke', 'Mütze'),
  pickWord('Der Hund _ auf seiner Decke.', 'liegt', 'fliegt'),
  pickWord('Wir _ Oma Blumen.', 'bringen', 'springen'),
  pickWord('Am Zug _ wir zum Abschied.', 'winken', 'trinken'),
  pickWord('Ich sehe mit meinem linken _.', 'Auge', 'Auto'),
  pickWord('Wir fahren mit dem _ zu Oma.', 'Auto', 'Auge'),
  pickWord('Im _ ist Wasser zum Putzen.', 'Eimer', 'Eier'),
  pickWord('Der Junge hat sich das _ gebrochen.', 'Bein', 'Wein'),
  pickWord('Um den Garten steht ein hoher _.', 'Zaun', 'Zahn'),
  pickWord('Ich sitze auf der _ und fliege hoch.', 'Schaukel', 'Schaufel'),
  pickWord('Das Mädchen trägt ein rotes _.', 'Kleid', 'Leid'),
  pickWord('Super! Ich halte den _ nach oben.', 'Daumen', 'Daunen'),
  pickWord('Im Winter ist der See aus _.', 'Eis', 'Reis'),
  pickWord('Das Brötchen kostet einen _.', 'Euro', 'Euter'),
  pickWord('Der _ schläft im Winter in seiner Höhle.', 'Bär', 'Bart'),
  pickWord('Im Aquarium schwimmt ein _.', 'Fisch', 'Tisch'),
  pickWord('Heute ist schönes _.', 'Wetter', 'Wasser'),
  pickWord('Ich lege die Gabel neben den _.', 'Teller', 'Keller'),
  pickWord('Ich schreibe Oma zwei _.', 'Briefe', 'Diebe'),
  pickWord('Die Polizei fängt die _.', 'Diebe', 'Briefe'),
  pickWord('Der Zug fährt auf der _.', 'Schiene', 'Biene'),
  pickWord('Das Dach ist aus roten _.', 'Ziegeln', 'Zwiebeln'),
  pickWord('Ich male auf ein Blatt _.', 'Papier', 'Klavier'),
  pickWord('Die Autos fahren auf der _.', 'Straße', 'Strafe'),
  pickWord('Im Schuh steckt mein _.', 'Fuß', 'Fluss'),
  pickWord('Fußball macht mir viel _.', 'Spaß', 'Spatz'),
  pickWord('Wir fahren mit dem _ über den Fluss.', 'Floß', 'Schloss'),
  pickWord('Ich gehe die _ hinauf.', 'Treppe', 'Krippe'),
  pickWord('Ich öffne die Tür mit dem _.', 'Schlüssel', 'Schüssel'),
  pickWord('In unsere _ gehen 24 Kinder.', 'Klasse', 'Kasse'),
  pickWord('Im _ gehen wir ins Freibad.', 'Sommer', 'Nummer'),
  pickWord('Am Samstag räume ich mein _ auf.', 'Zimmer', 'Eimer'),
  pickWord('Ich schlafe auf einem weichen _.', 'Kissen', 'Wissen'),
  pickWord('Am _ fliegt ein Flugzeug.', 'Himmel', 'Hummel'),
  pickWord('Für die Reise packe ich meinen _.', 'Koffer', 'Löffel'),
  pickWord('Mit dem _ schneide ich das Brot.', 'Messer', 'Wasser'),
  pickWord('Im Netz sitzt eine dicke _.', 'Spinne', 'Rinne'),
  pickWord('Wir sitzen am Tisch und _ zu Mittag.', 'essen', 'messen'),
  pickWord('Im Winter trage ich eine warme _.', 'Jacke', 'Hacke'),
  pickWord('Mit der _ ziehe ich den Nagel heraus.', 'Zange', 'Wange'),
  pickWord('Oma gibt mir einen Kuss auf die _.', 'Wange', 'Zange'),
  pickWord('Die Fahne hängt an einer langen _.', 'Stange', 'Schlange'),
  pickWord('Vielen _ für das Geschenk!', 'Dank', 'Bank'),
  pickWord('Meine Pullis liegen im _.', 'Schrank', 'Schranke'),
  pickWord('Nach dem Essen ist mein _ voll.', 'Bauch', 'Rauch'),
  pickWord('Am Morgen wasche ich mir das _.', 'Gesicht', 'Gedicht'),
  pickWord('Die Glocken läuten in der _.', 'Kirche', 'Kirsche'),
  pickWord('Ich trinke eine Tasse heiße _.', 'Milch', 'Mich'),
  pickWord('Bei Wind steigt mein _ hoch in die Luft.', 'Drachen', 'Rachen'),
  pickWord('Ich male mit einem bunten _.', 'Stift', 'Gift'),
  pickWord('Nach Montag kommt der _.', 'Dienstag', 'Donnerstag'),
  pickWord('Nach März kommt der _.', 'April', 'Apfel'),
  pickWord('Wir _ unsere Katze sehr.', 'lieben', 'leben'),
  pickWord('Ich möchte dich um Hilfe _.', 'bitten', 'bieten'),
  pickWord('Die Vögel _ ein Lied.', 'singen', 'sinken'),
  pickWord('Das Messer hat eine scharfe _.', 'Klinge', 'Klinke'),
  pickWord('Opa spielt mit seinem kleinen _.', 'Enkel', 'Engel'),
  pickWord('Im Herbst fallen die Blätter vom _.', 'Baum', 'Raum'),
  pickWord('Am Abend gehe ich ins _.', 'Bett', 'Brett'),
  pickWord('Am Abend putze ich mir die _.', 'Zähne', 'Hähne'),
  pickEnd('katze', 'Die Katze', 'schläft auf dem Kissen.', 'klettert auf die Leiter.', 'jagt eine Maus.'),
  pickEnd('eule', 'Die Eule', 'sitzt auf einem Baum.', 'fliegt über das Haus.', 'frisst eine Maus.'),
  pickEnd('mann', 'Der Mann', 'steigt auf die Leiter.', 'sitzt auf der Bank.', 'packt seinen Koffer.'),
  pickEnd('maedchen', 'Das Mädchen', 'sitzt auf der Schaukel.', 'spielt mit der Puppe.', 'isst eine Suppe.'),
  pickEnd('junge', 'Der Junge', 'lässt einen Drachen steigen.', 'isst ein Eis.', 'geht die Treppe hoch.'),
  pickEnd('schnecke', 'Die Schnecke', 'sitzt auf der Treppe.', 'kriecht an der Hecke hoch.', 'frisst ein Salatblatt.'),
  pickEnd('taube', 'Die Taube', 'sitzt auf dem Zaun.', 'badet im Wasser.', 'pickt Brotkrumen.'),
  pickEnd('spinne', 'Die Spinne', 'baut ein Netz.', 'sitzt im Eimer.', 'krabbelt über den Teller.'),
  pickEnd('kinder', 'Die Kinder', 'singen im Chor.', 'sitzen im Klassenzimmer.', 'spielen im Wasser.'),
  pickEnd('mutter', 'Die Mutter', 'schneidet eine Zwiebel.', 'backt einen Kuchen.', 'gießt die Blumen.'),
  pickEnd('baer', 'Der Bär', 'fängt einen Fisch im Fluss.', 'schläft in seiner Höhle.', 'klettert auf einen Baum.'),
  pickEnd('maus', 'Die Maus', 'sitzt in einem Eimer.', 'frisst ein Stück Käse.', 'läuft über einen Teller.'),
  pickEnd('kind', 'Das Kind', 'hat Fieber und liegt im Bett.', 'packt seinen Koffer.', 'putzt sich die Zähne.'),
  pickEnd('opa', 'Der Opa', 'liest auf der Bank die Zeitung.', 'gießt die Blumen.', 'fährt Fahrrad.'),
  pickEnd('floss', 'Zwei Kinder', 'fahren mit einem Floß über den Fluss.', 'bauen eine Sandburg.', 'spielen in ihrem Zimmer.'),
  pickEnd('lehrerin', 'Die Lehrerin', 'schreibt an die Tafel.', 'singt mit der Klasse.', 'trinkt einen Kaffee.'),
  pickEnd('hund', 'Der Hund', 'springt über den Zaun.', 'schläft auf seiner Decke.', 'bellt den Postboten an.'),
  pickEnd('vater', 'Der Vater', 'trägt einen schweren Koffer.', 'schneidet Brot mit dem Messer.', 'isst am Tisch eine Suppe.'),
  pickEnd('oma', 'Die Oma', 'stellt Teller auf den Tisch.', 'schläft in ihrem Sessel.', 'schneidet eine Zwiebel.'),
  pickEnd('drache', 'Der Drache', 'speit Feuer.', 'fliegt über das Wasser.', 'schläft auf seinem Schatz.'),
]

export const SEED: Item[] = [...LAUTE, ...MEHRZAHL, ...AUSTERNBANK, ...STRUDEL, ...WALBUCHT, ...LUECKE, ...KURZLANG, ...IE_WORDS, ...LESEN]
