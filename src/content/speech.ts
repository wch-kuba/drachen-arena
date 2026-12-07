// Every text the app can read aloud. scripts/gen-audio.ts turns each into a voice clip;
// the player looks clips up by the same key. Keep this the single source for spoken text.

import { normalize } from '../engine/check.ts'
import type { Item } from '../engine/types.ts'
import { becauseOf, isGapSentence, isSentence, pearlVowel, singularChange, umlautChange, wordOf } from '../engine/words.ts'
import { DRAGONS } from './dragons.ts'
import { ASK, ASK_ENDE, ASK_GROUP, ASK_SATZ, DEFAULT_HINT, HINT_ENDE, MARKET, MONSTER_LINES, T, GENTLE, PRAISE } from '../strings.ts'

/** Clip lookup key: same text → same clip, regardless of stray spaces or Unicode form. */
export const speechKey = (text: string) => normalize(text)

/** The instruction for an item (sentence mode and letter-group gaps have their own). */
export function askOf(item: Item): string {
  if (isSentence(item)) return ASK_SATZ
  if (item.type === 'lesen' && !isGapSentence(item)) return ASK_ENDE
  if (item.type === 'luecke' && [...item.answer].length > 1) return ASK_GROUP
  return ASK[item.type]
}

/**
 * What the speaker button on an item's task plaque reads: the instruction, then the word.
 * Wörter mit ie keeps the word back while a picture carries the task (it is a hint then).
 */
export function askParts(item: Item): string[] {
  if (item.type === 'ie' && item.image) return [askOf(item)]
  // Satzfalle: reading the word would point at it.
  if (item.type === 'satz') return [askOf(item)]
  // Flaschenpost is a reading task: the speaker reads the instruction only, never the sentence.
  if (item.type === 'lesen') return [askOf(item)]
  return [askOf(item), wordOf(item)]
}

/** The rule hint: the item's own, the umlaut change of a plural, or the exercise default. */
export function ruleOf(item: Item): string {
  if (item.hint) return item.hint
  if (item.type === 'lesen' && !isGapSentence(item)) return HINT_ENDE
  const change =
    item.type === 'mehrzahl' || item.type === 'umlaut'
      ? umlautChange(item.prompt, item.answer)
      : item.type === 'einzahl'
        ? singularChange(item)
        : undefined
  return change ? T.umlautRule(change.from, change.to) : DEFAULT_HINT[item.type]
}

/** What the speaker on a dragon's card reads: its kind, its power, its home. */
export function cardSay(kind: string): string[] {
  const c = DRAGONS.find((d) => d.id === kind)?.card
  return c ? [c.art, c.power, c.lives] : []
}

/** Austernbank, step 1: the pearl question for this word's vowel. */
export const pearlAskOf = (item: Item) => T.pearlAsk(pearlVowel(item).from)

/** Strudel, after a right umlaut answer, or undefined. */
export function becauseLine(item: Item): string | undefined {
  const b = becauseOf(item)
  return b && T.because(b.plural, b.umlaut, b.singular)
}

/** Walbucht, after the answer: the word kind and its rule ("Hund ist ein Nomen. Nomen schreibt man groß."). */
export const kindLineOf = (item: Item) => (item.kind ? T.kindLine(item.prompt, item.kind) : '')

/** Strudel: the singular with its article, as it is spoken. */
export const singularOf = (item: Item) => (item.article ? `${item.article} ${item.answer}` : item.answer)

/**
 * Every spoken text, by who says it. The narrator (one voice) reads instructions, tips and
 * feedback; words, plurals, sounds and sentences come in several voices, picked at random
 * each time (decided 2026-11-04, see PRODUCT.md › Audio). Oma Gischt (Part 22) speaks her own lines
 * in her own voice; the names of her goods are read by the narrator.
 */
export function spokenRoles(items: Item[]): { narrator: string[]; words: string[]; oma: string[] } {
  const narrator = [
    ...Object.values(ASK),
    ASK_SATZ,
    ASK_GROUP,
    ASK_ENDE,
    ...PRAISE,
    ...GENTLE,
    T.askName,
    T.askDragonName,
    T.tapEgg,
    T.fedSay,
    T.tapDragonSay,
    T.grewSay,
    T.perfect,
    T.flyHint,
    T.foundEggSay,
    T.landed,
    T.arenaRises,
    T.arenaStory,
    T.arenaWonSay,
    ...Object.values(MONSTER_LINES).flatMap((m) => [m.rises, m.story, m.wonSay, m.trophyNew, m.trophyAgain]),
    T.eggFights,
    T.letterFirst,
    T.letterMore,
    T.spellBroken,
    T.trapKeep,
    ...DRAGONS.flatMap((d) => cardSay(d.id)),
    T.almostNoun,
    T.almostCase,
    T.hintStart,
    T.hintShow,
    T.hintListen,
    T.hintChoice,
    T.satzMissed,
    T.satzColor,
    T.satzShow,
    ...Object.values(DEFAULT_HINT).map(T.hintRule),
    T.pearlHint,
    T.lossTwo,
    T.lossOne,
    T.lossNone,
    ...items.flatMap((i) => [askOf(i), T.hintRule(ruleOf(i))]),
    ...items.flatMap((i) => (i.type === 'umlaut' ? [pearlAskOf(i)] : [])),
    ...items.flatMap((i) => (i.type === 'einzahl' ? [becauseLine(i) ?? ''] : [])),
    ...items.flatMap((i) => (i.type === 'gross' && i.kind ? [kindLineOf(i)] : [])),
    ...MARKET.armorNames,
    ...Object.values(MARKET.lairNames),
    ...Object.values(MARKET.powerNames),
  ]
  const words = items.flatMap((i) => [
    wordOf(i),
    ...(i.type === 'mehrzahl' || i.type === 'umlaut' ? [i.answer] : []),
    ...(i.type === 'einzahl' ? [singularOf(i)] : []),
  ])
  const n = unique(narrator)
  const said = new Set(n)
  const oma = unique([
    MARKET.helloSay,
    MARKET.chooseSay,
    ...Object.values(MARKET.shelfSay),
    MARKET.notYetSay,
    MARKET.thanksSay,
    MARKET.forgingSay,
    MARKET.notGrownSay,
    MARKET.allDoneSay,
    MARKET.revealSay,
  ]).filter((t) => !said.has(t))
  return { narrator: n, words: unique(words).filter((w) => !said.has(w)), oma }
}

/** All spoken texts, each once. */
export function spokenTexts(items: Item[]): string[] {
  const { narrator, words, oma } = spokenRoles(items)
  return [...narrator, ...words, ...oma]
}

const unique = (texts: string[]) => [...new Set(texts.map(speechKey))].filter(Boolean)
