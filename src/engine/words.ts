// Word knowledge the exercises share: vowel classes, the target vowel, gaps and umlaut plurals.
// Pure functions over German text, so exercise content stays plain strings.

import { normalize } from './check.ts'
import type { Item, Mistake } from './types.ts'

export type Laut = 'Selbstlaut' | 'Zwielaut' | 'Umlaut'
export const LAUTE: Laut[] = ['Selbstlaut', 'Zwielaut', 'Umlaut']

const ZWIELAUTE = ['au', 'äu', 'ei', 'eu', 'ai']
const SELBSTLAUTE = 'aeiou'
const UMLAUTE = 'äöü'

/** One letter or letter group in a text: its position (in code points), length and class. */
export interface Unit {
  at: number
  len: number
  laut?: Laut
}

/**
 * Split a sentence into units the child can tap. A Zwielaut is one unit of two letters;
 * every other letter is its own unit. "ie" counts as two Selbstlaute, as in the school test.
 */
export function units(text: string): Unit[] {
  const ch = [...normalize(text).toLowerCase()]
  const out: Unit[] = []
  for (let i = 0; i < ch.length; i++) {
    const pair = ch[i] + (ch[i + 1] ?? '')
    if (ZWIELAUTE.includes(pair)) {
      out.push({ at: i, len: 2, laut: 'Zwielaut' })
      i++
    } else if (SELBSTLAUTE.includes(ch[i])) out.push({ at: i, len: 1, laut: 'Selbstlaut' })
    else if (UMLAUTE.includes(ch[i])) out.push({ at: i, len: 1, laut: 'Umlaut' })
    else out.push({ at: i, len: 1 })
  }
  return out
}

/** The class of a single letter or group ("ei" → Zwielaut), for the one-sound mode. */
export function lautOf(group: string): Laut | undefined {
  const u = units(group)
  return u.length === 1 ? u[0].laut : undefined
}

/** One code letter per letter of the text: s/z/u for the three classes, "." for anything else. */
const CODE: Record<Laut, string> = { Selbstlaut: 's', Zwielaut: 'z', Umlaut: 'u' }
export const CODE_LAUT: Record<string, Laut> = { s: 'Selbstlaut', z: 'Zwielaut', u: 'Umlaut' }

/** Encode a coloring (letter index → class) as a string the engine can compare like an answer. */
export function encode(length: number, paint: (i: number) => Laut | undefined): string {
  return Array.from({ length }, (_, i) => {
    const l = paint(i)
    return l ? CODE[l] : '.'
  }).join('')
}

/** The right coloring of a whole sentence (the answer of a sentence item). */
export function lauteCode(sentence: string): string {
  const by = new Map<number, Laut>()
  for (const u of units(sentence)) if (u.laut) for (let k = 0; k < u.len; k++) by.set(u.at + k, u.laut)
  return encode([...normalize(sentence)].length, (i) => by.get(i))
}

/** A Laute item is the sentence mode when its answer is a coloring, not a class name. */
export const isSentence = (item: Item) => item.type === 'laute' && !LAUTE.includes(item.answer as Laut)

/** Kurz oder lang: the vowel (or ie / doubled vowel) to judge. */
export function targetVowel(word: string, at?: number): { at: number; len: number } {
  const w = [...word.toLowerCase()].join('')
  if (at !== undefined) {
    const two = w.slice(at, at + 2)
    return { at, len: two === 'ie' || /^(aa|ee|oo)$/.test(two) ? 2 : 1 }
  }
  const m = /aa|ee|oo|ie|[aeiouäöü]/.exec(w)
  return m ? { at: m.index, len: m[0].length } : { at: 0, len: 0 }
}

/** Fehlende Buchstaben: "M_tze" → ["M", "tze"]. */
export function gapParts(prompt: string): [string, string] {
  const i = prompt.indexOf('_')
  return i < 0 ? [prompt, ''] : [prompt.slice(0, i), prompt.slice(i + 1)]
}

/** Flaschenpost: a sentence with a gap (pick the word), else a sentence start (pick the ending). */
export const isGapSentence = (item: Item) => item.type === 'lesen' && item.prompt.includes('_')

/** Flaschenpost: the whole sentence with the right word or ending in it. */
export function sentenceOf(item: Item): string {
  return isGapSentence(item) ? gapParts(item.prompt).join(item.answer) : `${item.prompt} ${item.answer}`
}

/** The whole word of an item, as it is spoken. */
export function wordOf(item: Item): string {
  if (item.type === 'luecke') return gapParts(item.prompt).join(item.answer)
  // Arena: the prompt is the misspelled spell; the word is the answer.
  if (item.type === 'fehler' || item.type === 'diktat' || item.type === 'satz') return item.answer
  if (item.type === 'lesen') return sentenceOf(item)
  return item.prompt
}

/** Satzfalle: the words of the sentence, and the bare word (without punctuation) at a place. */
export const sentenceWords = (item: Item) => item.prompt.split(' ')
export const bare = (token: string) => token.replace(/[.,!?;:]+$/, '')

/** Arena: the monster's misspelled word (Fehlerzauber, Satzfalle); none for Zauberspruch. */
export function spellOf(item: Item): string | undefined {
  if (item.type === 'fehler') return item.prompt
  if (item.type === 'satz') return bare(sentenceWords(item)[item.at ?? 0] ?? '')
  return undefined
}

/** The word an item teaches, for a dragon's card: the plural, the filled-in word, the ie word.
 *  Sound and vowel-length items teach a rule, not one word. */
export function favoriteWord(item: Item): string | undefined {
  if (item.type === 'mehrzahl') return item.answer
  if (item.type === 'luecke') return wordOf(item)
  if (item.type === 'ie') return item.answer
  if (item.type === 'gross') return item.prompt
  return undefined
}

/** "der Hut" → "Hut". */
export const withoutArticle = (s: string) => normalize(s).replace(/^(der|die|das)\s+/i, '')

/** The indefinite article for "der/die/das Nomen": eine for die, ein for der and das. */
export const indefinite = (s: string) => (/^die\s/i.test(normalize(s)) ? 'eine' : 'ein')

const PLAIN: Record<string, string> = { ä: 'a', ö: 'o', ü: 'u' }
const plain = (s: string) => s.replace(/[äöü]/g, (c) => PLAIN[c]).replace(/[ÄÖÜ]/g, (c) => PLAIN[c.toLowerCase()].toUpperCase())

/**
 * The vowel change from singular to plural: Hut → Hüte gives { from: "u", to: "ü", at: 1 }
 * (`at` = index in the plural). Laus → Läuse gives au → äu.
 */
export function umlautChange(singular: string, plural: string): { from: string; to: string; at: number } | undefined {
  const s = [...withoutArticle(singular)]
  const p = [...normalize(plural)]
  const at = p.findIndex((c, i) => /[äöüÄÖÜ]/.test(c) && s[i] && plain(c).toLowerCase() === s[i].toLowerCase())
  if (at < 0) return undefined
  const toAu = p[at].toLowerCase() === 'ä' && p[at + 1]?.toLowerCase() === 'u' && s[at + 1]?.toLowerCase() === 'u'
  const len = toAu ? 2 : 1
  return { from: s.slice(at, at + len).join('').toLowerCase(), to: p.slice(at, at + len).join('').toLowerCase(), at }
}

/** What kind of wrong plural the child typed (for the parent's stats). */
export function pluralMistake(typed: string, plural: string): Mistake {
  const t = normalize(typed).toLowerCase()
  const a = normalize(plural).toLowerCase()
  if (!/[äöü]/.test(a)) return 'ending'
  if (t === plain(a)) return 'umlaut'
  const umlauts = (s: string) => s.replace(/[^äöü]/g, '')
  return umlauts(t) === umlauts(a) ? 'ending' : 'both'
}

/** Strudel: the change back from plural to singular (Wände → Wand: ä → a), if any. */
export function singularChange(item: Item): { from: string; to: string; at: number } | undefined {
  const c = umlautChange(item.answer, withoutArticle(item.prompt))
  return c && { from: c.to, to: c.from, at: c.at }
}

/** Strudel, after a right umlaut answer: "Wände mit ä, weil Wand." */
export function becauseOf(item: Item): { plural: string; umlaut: string; singular: string } | undefined {
  const c = singularChange(item)
  return c && { plural: withoutArticle(item.prompt), umlaut: c.from, singular: item.answer }
}

/**
 * Austernbank: the vowel the pearl decision is about, in the singular without its article.
 * With a change it is the changing vowel (Hut → u, Laus → au); without one, the first a, o, u
 * or au (Hund → u, Auto → au). `to` is the plural's umlaut, or undefined when it stays.
 */
export function pearlVowel(item: Item): { at: number; from: string; to?: string } {
  const change = umlautChange(item.prompt, item.answer)
  if (change) return change
  const word = withoutArticle(item.prompt)
  const m = /au|[aou]/i.exec(word)
  return m ? { at: [...word.slice(0, m.index)].length, from: m[0].toLowerCase() } : { at: 0, from: '' }
}

/** The umlaut of a vowel the pearls land on: a → ä, au → äu. */
export const withDots = (v: string) => v.replace(/^a/, 'ä').replace(/^o/, 'ö').replace(/^u/, 'ü')
