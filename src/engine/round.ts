// A round of up to 10 items. Pure state; the game hook saves after every finished item,
// so leaving mid-round never loses crystals already earned. A wrong tap in a quiz is charged
// at once (rewards.ts › takeCrystals); the round only counts what was taken, for the summary.

import { crystalsFor, firstTry, miss as missAttempt, QUIZ, startAttempt, submit, type Attempt } from './attempt.ts'
import type { Item, Mistake } from './types.ts'

export interface Result {
  id: string
  firstTry: boolean
  crystals: number
  lastWrong?: string
  mistakes: Mistake[]
}

export interface Round {
  items: Item[]
  index: number
  attempt: Attempt
  results: Result[]
  /** Crystals taken for wrong taps in this round (what was really taken, after the floor). */
  lost: number
}

export const startRound = (items: Item[]): Round => ({ items, index: 0, attempt: startAttempt(), results: [], lost: 0 })

export const current = (r: Round): Item | undefined => r.items[r.index]

export const isOver = (r: Round) => r.index >= r.items.length

/**
 * Submit an answer. Returns the new round, `charged` when it was a wrong tap in a quiz (the
 * caller takes the crystals), and, when the item just finished, its result.
 */
export function answer(r: Round, typed: string): { round: Round; charged: boolean; finished?: Result } {
  const item = current(r)
  if (!item || r.attempt.done) return { round: r, charged: false }
  const attempt = submit(r.attempt, item, typed)
  const charged = QUIZ.has(item.type) && attempt.wrongs > r.attempt.wrongs
  if (!attempt.done) return { round: { ...r, attempt }, charged }
  const finished: Result = {
    id: item.id,
    firstTry: firstTry(attempt),
    crystals: crystalsFor(attempt, item),
    lastWrong: attempt.lastWrong,
    mistakes: attempt.mistakes,
  }
  return { round: { ...r, attempt, results: [...r.results, finished] }, charged, finished }
}

/** A wrong tap before the typing (see attempt.ts › miss). Always charged: it is a quiz step. */
export const miss = (r: Round): Round => ({ ...r, attempt: missAttempt(r.attempt) })

/** Count crystals taken for a wrong tap (after the floor), for the round's summary. */
export const chargeLoss = (r: Round, taken: number): Round => ({ ...r, lost: r.lost + taken })

/** Move on after a finished item. */
export function next(r: Round): Round {
  if (!r.attempt.done) return r
  return { ...r, index: r.index + 1, attempt: startAttempt() }
}

export const roundCrystals = (r: Round) => r.results.reduce((n, x) => n + x.crystals, 0)
export const roundFirstTries = (r: Round) => r.results.filter((x) => x.firstTry).length
