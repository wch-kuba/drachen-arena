// Arena (Part 18): which spells the monster casts, and the fight around a normal round.
// The fight is looks only: crystals, boxes and hints are the round's own (round.ts, attempt.ts).

import type { Monster } from '../content/monsters.ts'
import { ruleOf } from '../content/speech.ts'
import { pickRound, ROUND_SIZE } from './leitner.ts'
import type { Result } from './round.ts'
import { isNearMiss } from './spell.ts'
import type { ExerciseType, Item, Progress } from './types.ts'

/** The Arena's three formats, mixed in every round. */
export const ARENA_TYPES: readonly ExerciseType[] = ['fehler', 'diktat', 'satz']

/** Land items whose answer is one whole typed word: their stored wrong answers become spells. */
const WHOLE_WORD: ReadonlySet<ExerciseType> = new Set(['mehrzahl', 'umlaut', 'einzahl', 'ie'])

const OWN = 'own-mistake'

/**
 * A land word the child got wrong becomes a Fehlerzauber with the child's own wrong answer
 * ("Hauten" → Hüte). Its id is its own, so the Arena keeps its own box for it.
 */
export function ownSpells(items: Item[], progress: Record<string, Progress>): Item[] {
  return items.flatMap((i) => {
    const wrong = progress[i.id]?.lastWrong
    if (!i.active || !WHOLE_WORD.has(i.type) || !isNearMiss(wrong, i.answer)) return []
    return [{ ...i, id: `fehler~${i.id}`, type: 'fehler', prompt: wrong, hint: ruleOf(i), image: pictureOf(i), tags: [OWN] } satisfies Item]
  })
}

/** The picture of the word the spell stands for: a plural shows many, a singular one. */
function pictureOf(i: Item): string | undefined {
  if (!i.image) return undefined
  if (i.type === 'mehrzahl' || i.type === 'umlaut') return `${i.image}-viele`
  if (i.type === 'einzahl') return i.image.replace(/-viele$/, '')
  return i.image
}

/** An Arena word the child already typed wrong in the Arena shows that wrong answer next time. */
function withOwnSpell(i: Item, progress: Record<string, Progress>): Item {
  const wrong = progress[i.id]?.lastWrong
  return i.type === 'fehler' && isNearMiss(wrong, i.answer) ? { ...i, prompt: wrong } : i
}

/** One Arena round: the child's own mistakes first, then the usual Leitner order. */
export function pickArena(
  items: Item[],
  progress: Record<string, Progress>,
  now: number,
  size = ROUND_SIZE,
  rand: () => number = Math.random,
): Item[] {
  const pool = [...items, ...ownSpells(items, progress)]
  // Picked from a double round, then one item per word, so a word never comes twice in a round.
  const seen = new Set<string>()
  const once = pickRound(pool, progress, ARENA_TYPES, now, size * 2, rand).filter((i) => {
    const w = i.answer.toLowerCase()
    if (seen.has(w)) return false
    seen.add(w)
    return true
  })
  // The child's own mistakes always make the cut; then the round is mixed again.
  const own = (i: Item) => (i.tags?.includes(OWN) || isNearMiss(progress[i.id]?.lastWrong, i.answer) ? 0 : 1)
  const kept = [...once].sort((a, b) => own(a) - own(b)).slice(0, size)
  for (let k = kept.length - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1))
    ;[kept[k], kept[j]] = [kept[j], kept[k]]
  }
  return kept.map((i) => withOwnSpell(i, progress))
}

/** A monster's round: the Tintenkrake mixes its three formats with the child's own mistakes;
 *  any other monster casts its own formats in the usual Leitner order. */
export function pickFor(m: Monster, items: Item[], progress: Record<string, Progress>, now: number): Item[] {
  return m.id === 'krake' ? pickArena(items, progress, now) : pickRound(items, progress, m.formats, now)
}

/** How hard a finished item hits: first try is a critical hit. Same steps as the crystals. */
export type Hit = 'crit' | 'hit' | 'small'

export const hitOf = (r: Result): Hit => (r.crystals >= 3 ? 'crit' : r.crystals === 2 ? 'hit' : 'small')

export interface Fight {
  /** Monster health: one point per item in the round, so it always falls on the last one. */
  hp: number
  max: number
  /** Last thing that happened, for the animation. */
  last?: Hit | 'block'
}

export const startFight = (items: number): Fight => ({ hp: items, max: items })

/** A finished item: the dragon hits, the monster loses one point. */
export const strike = (f: Fight, r: Result): Fight => ({ ...f, hp: Math.max(0, f.hp - 1), last: hitOf(r) })

/** A wrong try: the monster blocks. Nothing is lost anywhere. */
export const block = (f: Fight): Fight => ({ ...f, last: 'block' })

export const isBeaten = (f: Fight) => f.max > 0 && f.hp === 0

/**
 * Damage stage (Part 19), looks only: 0 fresh, 1 wounded after the first third of the hits,
 * 2 nearly beaten after two thirds. Crossing into a new stage is a big blow-up moment.
 */
export type DamageStage = 0 | 1 | 2

export function stageOf(f: Fight): DamageStage {
  if (!f.max) return 0
  const lost = (f.max - f.hp) / f.max
  return lost >= 2 / 3 ? 2 : lost >= 1 / 3 ? 1 : 0
}

/** The slots after which a new stage starts (the marks on the fight strip). */
export const stageMarks = (max: number): number[] => [Math.ceil(max / 3), Math.ceil((2 * max) / 3)].filter((n, i, a) => n > 0 && n < max && a.indexOf(n) === i)
