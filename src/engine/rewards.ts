// The reward loop (plan/v1-06-rewards.md). Pure functions on the profile; the game hook saves.
// Dragons, growth and open lands only go up. Crystals go up, except for one rule (Part 21):
// a wrong tap in a quiz costs QUIZ_PENALTY crystals, taken only from the current goal, so a
// penalty never undoes a hatch, a growth step or an open land.
// One goal at a time, always filled with crystals:
//   egg      → STEP_COST crystals, then the child names the baby dragon
//   feeding  → the newest dragon grows hatchling → young → grown, STEP_COST crystals a step
//   grown    → it finds the next egg
//   item done → 3 / 2 / 1 crystals, a quiz 3 or 0 (attempt.ts); round done → +ROUND_BONUS
//   wrong tap in a quiz → −QUIZ_PENALTY, down to an empty goal at most
// Every step (hatch, young, grown) opens the next land.

import { DRAGONS } from '../content/dragons.ts'
import type { Dragon, ExerciseType, LandType, Profile } from './types.ts'

/** Crystals for each step: the egg, and each growth step after it. */
export const STEP_COST = 100
export const ROUND_BONUS = 10
/** Crystals a wrong tap in a quiz costs (Part 21, decided 2026-12-06). */
export const QUIZ_PENALTY = 2

/** Mehrzahl first, then its two umlaut lands: umlaut plurals are the child's biggest gap. One more land per step. */
export const UNLOCK_ORDER: LandType[] = ['mehrzahl', 'umlaut', 'einzahl', 'luecke', 'ie', 'laute', 'kurzlang']

/** Lands open from the start on every profile, outside the unlock order (Walbucht, Part 16; Flaschenpost, Part 17). */
export const ALWAYS_OPEN: ReadonlySet<ExerciseType> = new Set(['gross', 'lesen'])

/** Lands closed for now, whatever the profile says (Echo-Grotte: content not ready yet). */
export const BLOCKED: ReadonlySet<ExerciseType> = new Set(['kurzlang'])

export const STAGES = ['hatchling', 'young', 'grown'] as const
export type Stage = (typeof STAGES)[number]

export function addCrystals(p: Profile, n: number): Profile {
  return { ...p, crystals: p.crystals + n, goalCrystals: p.goalCrystals + n }
}

/**
 * A wrong tap in a quiz: take up to `n` crystals from the current goal, never below an empty
 * goal. Steps already taken (a ready egg, a growth, an open land) stay. `taken` is what was
 * really taken, for the loss moment and the round's summary.
 */
export function takeCrystals(p: Profile, n: number): { profile: Profile; taken: number } {
  // Never more than the child still holds: the Drachenmarkt (Part 22) may have emptied the purse.
  const taken = Math.max(0, Math.min(n, p.goalCrystals, p.crystals))
  if (!taken) return { profile: p, taken }
  return {
    profile: { ...p, crystals: p.crystals - taken, goalCrystals: p.goalCrystals - taken, lost: (p.lost ?? 0) + taken },
    taken,
  }
}

/** The dragon being fed: the newest one, while it still grows. */
export const growing = (p: Profile): Dragon | undefined => {
  const d = p.dragons.at(-1)
  return d && d.stage !== 'grown' ? d : undefined
}

/** The dragon in the next egg: the next unfound one in roster order (land dragons first). */
export function pickDragon(p: Profile): string | undefined {
  const found = new Set(p.dragons.map((d) => d.kind))
  if (p.pendingHatch) found.add(p.pendingHatch)
  return DRAGONS.find((d) => !found.has(d.id))?.id
}

/** The dragon in the egg, so the egg can show its colors. With every dragon found, the last one. */
export const eggKind = (p: Profile): string => p.pendingHatch ?? pickDragon(p) ?? DRAGONS[DRAGONS.length - 1].id

/** What the crystals fill now. `done` when all dragons are found and grown (until v2 adds more). */
export type Goal = { egg: string } | { dragon: Dragon } | { done: true }

export function goalOf(p: Profile): Goal {
  const d = growing(p)
  if (d) return { dragon: d }
  if (p.pendingHatch) return { egg: p.pendingHatch }
  const kind = pickDragon(p)
  return kind ? { egg: kind } : { done: true }
}

/** The next land to open, if any. */
export const nextLand = (p: Profile): LandType | undefined =>
  UNLOCK_ORDER.find((l) => !p.unlockedWorlds.includes(l) && !BLOCKED.has(l))

const openNext = (p: Profile): Profile => {
  const open = nextLand(p)
  return open ? { ...p, unlockedWorlds: [...p.unlockedWorlds, open] } : p
}

/**
 * After a finished round: bonus and round count, then at most one step if the goal is full.
 */
export function endRound(p: Profile, land?: LandType): Profile {
  return takeStep({ ...addCrystals(p, ROUND_BONUS), rounds: p.rounds + 1, lastLand: land ?? p.lastLand })
}

/** The Tintenkrake opens once the child has a dragon to fight with (Part 18); a monster that is
 *  open from the start (Fangzahn, Part 19) is fought by the child's egg until then. */
export const arenaOpen = (p: Profile, fromStart = false) => fromStart || p.dragons.length > 0

/** A monster beaten in the Arena becomes a trophy. Display only; a second win adds nothing. */
export const beatMonster = (p: Profile, id: string): Profile =>
  p.trophies?.includes(id) ? p : { ...p, trophies: [...(p.trophies ?? []), id] }

/** A full goal with no step waiting to be shown: Home takes the step (e.g. after leaving a round early). */
export const stepDue = (p: Profile): boolean =>
  !p.pendingHatch && !p.pendingGrowth && p.goalCrystals >= STEP_COST && !('done' in goalOf(p))

/**
 * At most one step if the goal is full: the fed dragon grows (a land opens, the growth waits
 * to be shown), or the egg is ready. While a step waits to be shown, no further step is taken.
 */
export function takeStep(p: Profile): Profile {
  if (!stepDue(p)) return p
  const goal = goalOf(p)
  if ('dragon' in goal) {
    const d = goal.dragon
    const stage = STAGES[STAGES.indexOf(d.stage) + 1]
    const opened = nextLand(p)
    return openNext({
      ...p,
      goalCrystals: p.goalCrystals - STEP_COST,
      dragons: p.dragons.map((x) => (x.id === d.id ? { ...x, stage } : x)),
      pendingGrowth: { id: d.id, land: opened },
    })
  }
  if ('egg' in goal) return { ...p, goalCrystals: p.goalCrystals - STEP_COST, pendingHatch: goal.egg }
  return p
}

/** The child named the dragon in the ready egg. Opens the next land. */
export function hatch(p: Profile, name: string, now: number): Profile {
  if (!p.pendingHatch) return p
  const dragon: Dragon = { id: `d${now}`, kind: p.pendingHatch, name: name.trim(), hatchedAt: now, stage: 'hatchling' }
  return openNext({ ...p, pendingHatch: undefined, dragons: [...p.dragons, dragon] })
}

export const isUnlocked = (p: Profile, land: ExerciseType) =>
  !BLOCKED.has(land) && (ALWAYS_OPEN.has(land) || p.unlockedWorlds.includes(land))

/** Crystals still needed for the current goal (0 when it is full). */
export const goalLeft = (p: Profile) => Math.max(0, STEP_COST - p.goalCrystals)

/** The child has seen the growth moment. */
export const seeGrowth = (p: Profile): Profile => ({ ...p, pendingGrowth: undefined })

/** The stage a dragon had before its last growth step. */
export const stageBefore = (s: Stage): Stage => STAGES[Math.max(0, STAGES.indexOf(s) - 1)]

/** A word counts as firmly known from this Leitner box on (right on the first try twice in a row). */
export const FAVORITE_BOX = 3

/**
 * The dragon being fed gets a favorite word for its card: the first word that reaches
 * FAVORITE_BOX while it is fed. Display only; crystals, goals and lands are untouched.
 */
export function learnWord(p: Profile, word: string): Profile {
  const d = growing(p)
  if (!d || d.word || !word) return p
  return { ...p, dragons: p.dragons.map((x) => (x.id === d.id ? { ...x, word } : x)) }
}

/** How full the goal is, 0..1. */
export const goalFill = (p: Profile) => Math.min(1, p.goalCrystals / STEP_COST)

/** How close the goal looks: 0 below half, then 1 / 2 / 3 from 50 / 75 / 90 % (egg cracks, a full dragon's glow). */
export const fillLevel = (fill: number): 0 | 1 | 2 | 3 => (fill >= 0.9 ? 3 : fill >= 0.75 ? 2 : fill >= 0.5 ? 1 : 0)
