// One item, from first try to done. Hints grow with each wrong try.
//   try 1 wrong → rule hint
//   try 2 wrong → partial reveal
//   try 3 wrong → full answer shown, child copies it once, item goes back to box 1
// Typing is safe: a wrong typed try costs nothing. A quiz (a tap on a button) is not: each wrong
// tap costs QUIZ_PENALTY crystals (rewards.ts), and a quiz item pays only when right on the first
// try (Part 21, decided 2026-12-06: the child was guessing for crystals).

import { check, normalize, type Verdict } from './check.ts'
import type { ExerciseType, Item, Mistake } from './types.ts'
import { pluralMistake, spellOf } from './words.ts'

export type HintLevel = 0 | 1 | 2 | 3

export interface Attempt {
  wrongs: number
  hint: HintLevel
  /** Last verdict, for the feedback pane. */
  last?: Verdict
  /** Last wrong answer typed (stored in Progress for the parent). */
  lastWrong?: string
  /** Kind of each wrong try (Mehrzahl only), for the parent's stats. */
  mistakes: Mistake[]
  done: boolean
}

export const startAttempt = (): Attempt => ({ wrongs: 0, hint: 0, mistakes: [], done: false })

export function submit(a: Attempt, item: Item, typed: string): Attempt {
  if (a.done) return a
  const v = check(typed, item.answer)
  if (v.kind === 'right') return { ...a, last: v, done: true }
  // Almost right is not a wrong try: the child fixes the capitals and keeps the reward.
  if (v.kind === 'almost') return { ...a, last: v }
  const wrongs = a.wrongs + 1
  return {
    ...a,
    last: v,
    wrongs,
    hint: Math.min(3, a.hint + 1) as HintLevel,
    lastWrong: normalize(typed),
    mistakes: item.type === 'mehrzahl' || item.type === 'umlaut' ? [...a.mistakes, pluralMistake(typed, item.answer)] : a.mistakes,
  }
}

/**
 * A wrong decision before the typing (Austernbank: the pearls). Counts as a wrong try for the
 * crystals and the box, but leaves the typing hints alone: the decision has its own help.
 */
export function miss(a: Attempt): Attempt {
  if (a.done) return a
  return { ...a, wrongs: a.wrongs + 1, mistakes: [...a.mistakes, 'umlaut'] }
}

/** The whole item is a tap on a button (or a coloring checked with Fertig): every wrong try is a wrong tap. */
export const QUIZ: ReadonlySet<ExerciseType> = new Set(['laute', 'kurzlang', 'gross', 'lesen'])

/** A button step, then typing (Austernbank, Satzfalle): the wrong taps come through `miss`. */
export const TWO_STEP: ReadonlySet<ExerciseType> = new Set(['umlaut', 'satz'])

/** Right on the first try, no hint seen. Only this moves an item up a box. */
export const firstTry = (a: Attempt) => a.done && a.wrongs === 0

/**
 * Crystals for finishing an item. Typed: fewer when hints were needed, never zero. A quiz pays
 * only on the first try; after a wrong tap it pays nothing (the tap already cost crystals).
 * Two-step items: a wrong tap counts as a wrong try, so the typing then pays 2 or 1.
 */
export function crystalsFor(a: Attempt, item: Item): number {
  if (!a.done) return 0
  if (QUIZ.has(item.type)) return a.wrongs === 0 ? 3 : 0
  return a.wrongs === 0 ? 3 : a.wrongs === 1 ? 2 : 1
}

/**
 * How many leading letters the partial-reveal hint shows (hint level 2). 0 = no letter reveal.
 * Wörter mit ie: the first letter. Fehlende Buchstaben: the first letter of a two-letter gap.
 * Mehrzahl: the start of the word up to and including the first letter that differs from the
 * prompt word (Hut → "Hü"te, Korb → "Kö"rbe), capped at half the answer.
 */
export function revealCount(item: Item): number {
  const len = [...normalize(item.answer)].length
  if (item.type === 'ie') return len > 1 ? 1 : 0
  if (item.type === 'luecke') return len > 1 ? 1 : 0
  if (item.type === 'einzahl') return len > 2 ? 1 : 0
  // Arena: the word up to and including the first letter the spell got wrong (that is the help:
  // where the spell breaks), never the whole word.
  if (item.type === 'diktat') return Math.max(1, Math.ceil([...normalize(item.answer)].length / 3))
  if (item.type === 'fehler' || item.type === 'satz') {
    const a = [...normalize(item.answer)]
    const p = [...normalize(spellOf(item) ?? '')]
    const at = a.findIndex((ch, i) => ch !== p[i])
    return Math.max(1, Math.min(a.length - 1, (at === -1 ? a.length : at) + 1))
  }
  if (item.type !== 'mehrzahl' && item.type !== 'umlaut') return 0
  const answer = [...normalize(item.answer)]
  const cap = Math.floor(answer.length / 2)
  if (cap === 0) return 0
  const base = [...normalize(item.prompt).replace(/^\S+\s+/, '')]
  let diff = answer.findIndex((ch, i) => ch.toLowerCase() !== base[i]?.toLowerCase())
  if (diff === -1) diff = answer.length
  return Math.max(1, Math.min(cap, diff + 1))
}
