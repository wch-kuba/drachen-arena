// Arena word pool (Part 18, plan/v1-18-arena.md): the parent's school list of 2026-11-29,
// cleaned (typos fixed, "Flaß" became Floß and Fluss, the personal name dropped, duplicates once).
// Each word has the spelling pattern it trains; that picks its made mistake and its rule hint.
// Lands keep their own words; words that are in both reuse their voice clips.

import { misspell } from '../engine/spell.ts'
import type { Item, SpellPattern } from '../engine/types.ts'
import { SPELL_RULE } from '../strings.ts'
import { SEED } from './seed.ts'

export interface ArenaWord {
  word: string
  pattern: SpellPattern
}

/**
 * Satzfalle: one short sentence per word, our own, with `_` where the word stands. The monster
 * writes its misspelling there; the child finds it and types it right. Kept short (4–7 words)
 * for an early reader; no names of real people.
 */
export const SENTENCES: Record<string, string> = {
  Auge: 'Die Katze hat ein grünes _.',
  Haus: 'Wir wohnen in einem großen _.',
  Auto: 'Das rote _ fährt schnell.',
  Maus: 'Die kleine _ frisst Käse.',
  Zaun: 'Der Hund springt über den _.',
  Schaukel: 'Im Garten steht eine _.',
  Taube: 'Eine _ sitzt auf dem Dach.',
  Daumen: 'Ich halte den _ hoch.',
  Baum: 'Der Vogel sitzt auf dem _.',
  Bauch: 'Mein _ ist ganz voll.',
  Eimer: 'Im _ ist Wasser.',
  Leiter: 'Papa steigt auf die _.',
  Bein: 'Der Storch steht auf einem _.',
  Kleid: 'Sie trägt ein blaues _.',
  Seife: 'Ich wasche die Hände mit _.',
  Eis: 'Im Sommer esse ich gern _.',
  Reise: 'Die _ geht ans Meer.',
  Eule: 'Die _ fliegt in der Nacht.',
  Feuer: 'Das _ ist heiß.',
  Euro: 'Das Heft kostet einen _.',
  Fieber: 'Ich bin krank und habe _.',
  Zwiebel: 'Mama schneidet eine _.',
  Briefe: 'Der Postbote bringt zwei _.',
  Diebe: 'Die _ laufen schnell weg.',
  Schiene: 'Der Zug fährt auf der _.',
  Ziegel: 'Auf dem Dach fehlt ein _.',
  Papier: 'Ich male auf weißes _.',
  lieben: 'Wir _ unseren Hund.',
  Dienstag: 'Am _ habe ich Sport.',
  liegen: 'Die Bücher _ auf dem Tisch.',
  Fisch: 'Im Teich schwimmt ein _.',
  Stift: 'Ich schreibe mit dem _.',
  April: 'Im _ regnet es oft.',
  Straße: 'Das Auto fährt auf der _.',
  Fuß: 'Mein _ tut weh.',
  Spaß: 'Das Spiel macht viel _.',
  grüßen: 'Wir _ die Lehrerin.',
  Floß: 'Wir bauen ein _ aus Holz.',
  Fluss: 'Das Boot fährt auf dem _.',
  Wetter: 'Heute ist schönes _.',
  Wasser: 'Ich trinke ein Glas _.',
  Sonne: 'Die _ scheint hell.',
  Teller: 'Das Brot liegt auf dem _.',
  Treppe: 'Ich laufe die _ hoch.',
  Löffel: 'Ich esse mit dem _.',
  Schlüssel: 'Papa sucht den _.',
  Klasse: 'In meiner _ sind zwanzig Kinder.',
  Sommer: 'Im _ gehen wir baden.',
  Zimmer: 'Mein _ ist aufgeräumt.',
  Mutter: 'Meine _ liest ein Buch.',
  Butter: 'Ich esse Brot mit _.',
  Kissen: 'Mein _ ist weich.',
  Puppe: 'Die _ hat lange Haare.',
  Suppe: 'Die _ ist noch heiß.',
  Himmel: 'Der _ ist blau.',
  Koffer: 'Der _ ist schwer.',
  Messer: 'Das _ ist scharf.',
  Spinne: 'Die _ baut ein Netz.',
  Essen: 'Das _ steht auf dem Tisch.',
  bitten: 'Wir _ um Hilfe.',
  Hecke: 'Der Ball liegt in der _.',
  Decke: 'Die _ ist warm.',
  Schnecke: 'Die _ kriecht langsam.',
  Jacke: 'Zieh deine _ an!',
  Mücke: 'Eine _ sticht mich.',
  Glatze: 'Opa hat eine _.',
  Katze: 'Die _ schläft auf dem Sofa.',
  Klinke: 'Ich drücke die _ runter.',
  Enkel: 'Oma besucht ihren _.',
  Bank: 'Wir sitzen auf der _.',
  Dank: 'Vielen _ für das Geschenk!',
  Schrank: 'Die Jacke hängt im _.',
  winken: 'Wir _ dem Zug.',
  Klinge: 'Die _ ist sehr scharf.',
  Zangen: 'Der Krebs hat zwei _.',
  Engel: 'Am Baum hängt ein _.',
  Stange: 'Die Fahne hängt an einer _.',
  Wange: 'Oma küsst meine _.',
  bringen: 'Wir _ Oma Blumen.',
  singen: 'Die Kinder _ ein Lied.',
  Chaos: 'In meinem Zimmer ist _.',
  Christbaum: 'Der _ hat viele Kugeln.',
  Chlor: 'Das Schwimmbad riecht nach _.',
  Chor: 'Ich singe im _.',
  Gesicht: 'Ich wasche mein _.',
  Kirche: 'Die Glocken der _ läuten.',
  Milch: 'Die Katze trinkt _.',
  Drachen: 'Der _ fliegt hoch am Himmel.',
  Tochter: 'Die _ hilft ihrer Mutter.',
  Bär: 'Der _ mag Honig.',
}

const group = (pattern: SpellPattern, words: string) => words.split(/\s+/).filter(Boolean).map((word) => ({ word, pattern }))

export const ARENA_WORDS: ArenaWord[] = [
  ...group('au', 'Auge Haus Auto Maus Zaun Schaukel Taube Daumen Baum Bauch'),
  ...group('ei', 'Eimer Leiter Bein Kleid Seife Eis Reise'),
  ...group('eu', 'Eule Feuer Euro'),
  ...group('ie', 'Fieber Zwiebel Briefe Diebe Schiene Ziegel Papier lieben Dienstag liegen'),
  ...group('i', 'Fisch Stift April'),
  ...group('sz', 'Straße Fuß Spaß grüßen Floß'),
  ...group('ss', 'Fluss'),
  ...group(
    'double',
    'Wetter Wasser Sonne Teller Treppe Löffel Schlüssel Klasse Sommer Zimmer Mutter Butter Kissen Puppe Suppe Himmel Koffer Messer Spinne Essen bitten',
  ),
  ...group('ck', 'Hecke Decke Schnecke Jacke Mücke'),
  ...group('tz', 'Glatze Katze'),
  ...group('nk', 'Klinke Enkel Bank Dank Schrank winken'),
  ...group('ng', 'Klinge Zangen Engel Stange Wange bringen singen'),
  ...group('chk', 'Chaos Christbaum Chlor Chor'),
  ...group('ch', 'Gesicht Kirche Milch Drachen Tochter'),
  ...group('ae', 'Bär'),
]

/** Real words a made mistake must not turn into (lowercase): the pool, the seed, and a few more. */
const KNOWN = new Set(
  [
    ...ARENA_WORDS.map((w) => w.word),
    ...SEED.flatMap((i) => [i.prompt, i.answer]),
    'Kirsche', 'sinken', 'zanken', 'wanken', 'wanke',
  ].map((w) => w.toLowerCase()),
)

const SLUG: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }
const slug = (s: string) => s.toLowerCase().replace(/[äöüß]/g, (c) => SLUG[c])

/**
 * Words whose picture can't name the word alone (verbs, days, feelings, people, a blade).
 * Since Part 19 every arena word has a picture (the parent's ask, 2026-12-02), but Fehlerzauber
 * still reads these aloud so a misspelling can never be read as another word.
 */
export const ARENA_SAY_ALOUD = new Set(
  'lieben liegen grüßen bitten bringen Dienstag April Spaß Dank Tochter Enkel Chlor Klinge Wange Christina'.split(' '),
)

/**
 * Fangzahn's words (Part 19): the parent's school list of 2026-12-02, exactly as given, with
 * typos fixed (Fisch, Löffel, Mücke, grüßen, "Flaß" → Floß) and duplicates once. Unlike the
 * Tintenkrake's pool it has no Fluss and keeps the name Christina (the parent's decision: it is
 * on the school list as a Ch word).
 */
export const FANGZAHN_WORDS: ArenaWord[] = [
  ...ARENA_WORDS.filter((w) => w.word !== 'Fluss'),
  { word: 'Christina', pattern: 'chk' },
]

/** Fehlerzauber: the monster's spell is the word with one made mistake; the answer is the word. */
const fehler = (w: ArenaWord): Item => ({
  id: `fehler:${slug(w.word)}`,
  type: 'fehler',
  prompt: misspell(w.word, w.pattern, KNOWN) ?? w.word,
  answer: w.word,
  image: slug(w.word),
  hint: SPELL_RULE[w.pattern],
  pattern: w.pattern,
  source: 'seed',
  active: true,
})

/** Zauberspruch: the spell is only heard; the child types the word. */
const diktat = (w: ArenaWord): Item => ({
  id: `diktat:${slug(w.word)}`,
  type: 'diktat',
  prompt: w.word,
  answer: w.word,
  hint: SPELL_RULE[w.pattern],
  pattern: w.pattern,
  source: 'seed',
  active: true,
})

/** Satzfalle: the sentence with the misspelled word in it; `at` is that word's place (word index). */
function satz(w: ArenaWord): Item[] {
  const template = SENTENCES[w.word]
  const wrong = misspell(w.word, w.pattern, KNOWN)
  if (!template || !wrong) return []
  const prompt = template.replace('_', wrong)
  return [{
    id: `satz:${slug(w.word)}`,
    type: 'satz',
    prompt,
    answer: w.word,
    at: template.split(' ').findIndex((t) => t.includes('_')),
    hint: SPELL_RULE[w.pattern],
    pattern: w.pattern,
    source: 'seed',
    active: true,
  }]
}

/** Hördiktat (Fangzahn): the word is heard and its picture shown; no rule hint, the help is letters. */
const hoeren = (w: ArenaWord): Item => ({
  id: `hoeren:${slug(w.word)}`,
  type: 'hoeren',
  prompt: w.word,
  answer: w.word,
  image: slug(w.word),
  pattern: w.pattern,
  source: 'seed',
  active: true,
})

/** Every Arena item: the Tintenkrake's words as Fehlerzauber, Zauberspruch and Satzfalle, and
 *  Fangzahn's as Hördiktat. */
export const ARENA: Item[] = [...ARENA_WORDS.flatMap((w) => [fehler(w), diktat(w), ...satz(w)]), ...FANGZAHN_WORDS.map(hoeren)]
