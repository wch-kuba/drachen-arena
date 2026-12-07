import { describe, expect, it } from 'vitest'
import { DRAGONS } from '../content/dragons.ts'
import { emptyProfile } from './storage.ts'
import {
  fillLevel,
  goalFill,
  learnWord,
  ROUND_BONUS,
  STEP_COST,
  UNLOCK_ORDER,
  ALWAYS_OPEN,
  BLOCKED,
  isUnlocked,
  nextLand,
  addCrystals,
  eggKind,
  endRound,
  goalLeft,
  goalOf,
  growing,
  hatch,
  seeGrowth,
  stageBefore,
  stepDue,
  takeCrystals,
  takeStep,
} from './rewards.ts'
import type { Profile } from './types.ts'

/** Play one round of 10 items, each worth `per` crystals. */
const play = (p: Profile, per: number, land = UNLOCK_ORDER[0]) => {
  for (let i = 0; i < 10; i++) p = addCrystals(p, per)
  return endRound(p, land)
}

/** Rounds until the goal takes a step (egg ready or dragon grown). */
const roundsToStep = (p: Profile, per: number) => {
  const before = JSON.stringify([p.pendingHatch, p.dragons])
  let n = 0
  while (JSON.stringify([p.pendingHatch, p.dragons]) === before) {
    p = play(p, per)
    n++
  }
  return { p, n }
}

const withDragon = (stage: 'hatchling' | 'young' | 'grown'): Profile => ({
  ...emptyProfile(),
  dragons: [{ id: 'd', kind: 'perle', name: 'Funkel', hatchedAt: 0, stage }],
  unlockedWorlds: ['mehrzahl', 'luecke'],
})

describe('egg', () => {
  it('needs 3 perfect rounds and at most 5 rounds when every answer was shown', () => {
    expect(roundsToStep(emptyProfile(), 3).n).toBe(3)
    expect(roundsToStep(emptyProfile(), 1).n).toBe(5)
  })

  it('carries extra crystals into the next goal', () => {
    const p = play(play(play(emptyProfile(), 3), 3), 3)
    expect(p.goalCrystals).toBe(3 * (30 + ROUND_BONUS) - STEP_COST)
    expect(p.crystals).toBe(3 * (30 + ROUND_BONUS))
  })

  it('holds one ready egg at a time and never loses crystals', () => {
    let p = { ...emptyProfile(), goalCrystals: 250 }
    p = endRound(p, 'mehrzahl')
    expect(p.pendingHatch).toBeDefined()
    const after = endRound(p, 'mehrzahl')
    expect(after.pendingHatch).toBe(p.pendingHatch)
    expect(after.goalCrystals).toBe(p.goalCrystals + ROUND_BONUS)
  })

  it('hatches the roster in order, land dragons first, whatever land is played', () => {
    let p = emptyProfile()
    for (const [n, d] of DRAGONS.entries()) {
      expect(eggKind(p)).toBe(d.id)
      p = { ...p, goalCrystals: STEP_COST }
      p = endRound(p, UNLOCK_ORDER[n % UNLOCK_ORDER.length])
      expect(p.pendingHatch).toBe(d.id)
      p = hatch(p, `D${n}`, n)
      p = { ...p, dragons: p.dragons.map((x) => ({ ...x, stage: 'grown' as const })) }
    }
    // Land dragons come first, in land order; the always-open lands' dragons sit next to their
    // neighbors: Flaschenpost's after Perlenriff's, Walbucht's after Strudel's.
    const landDragons = DRAGONS.filter((d) => d.land)
    expect(DRAGONS.slice(0, landDragons.length)).toEqual(landDragons)
    expect(landDragons.filter((d) => !ALWAYS_OPEN.has(d.land!)).map((d) => d.land)).toEqual(UNLOCK_ORDER)
    expect(landDragons.map((d) => d.id).slice(0, 5)).toEqual(['perle', 'flasche', 'auster', 'strudel', 'wal'])
  })
})

describe('feeding', () => {
  it('fills an egg first, then the newest dragon until it is grown', () => {
    expect(goalOf(emptyProfile())).toEqual({ egg: DRAGONS[0].id })
    expect(goalOf(withDragon('hatchling'))).toMatchObject({ dragon: { name: 'Funkel' } })
    expect(goalOf(withDragon('young'))).toMatchObject({ dragon: { stage: 'young' } })
    expect(goalOf(withDragon('grown'))).toEqual({ egg: DRAGONS[1].id })
  })

  it('grows one step per STEP_COST crystals and opens a land each step', () => {
    let p = endRound({ ...withDragon('hatchling'), goalCrystals: STEP_COST - ROUND_BONUS }, 'mehrzahl')
    expect(p.dragons[0].stage).toBe('young')
    expect(p.goalCrystals).toBe(0)
    expect(p.unlockedWorlds).toEqual(['mehrzahl', 'luecke', 'umlaut'])
    p = endRound({ ...seeGrowth(p), goalCrystals: 2 * STEP_COST }, 'mehrzahl')
    expect(p.dragons[0].stage).toBe('grown')
    expect(p.unlockedWorlds.at(-1)).toBe('einzahl')
    // One step per round; the rest carries into the next egg.
    expect(p.pendingHatch).toBeUndefined()
    expect(p.goalCrystals).toBe(STEP_COST + ROUND_BONUS)
    expect(growing(p)).toBeUndefined()
  })

  it('takes 3–5 rounds for every step', () => {
    for (const stage of ['hatchling', 'young'] as const) {
      expect(roundsToStep(withDragon(stage), 3).n).toBe(3)
      expect(roundsToStep(withDragon(stage), 1).n).toBe(5)
    }
  })

  it('opens all open lands while the second dragon grows', () => {
    let p = emptyProfile()
    let rounds = 0
    while (nextLand(p) && rounds < 50) {
      p = play(p, 3)
      rounds++
      if (p.pendingHatch) p = hatch(p, 'X', rounds)
      p = seeGrowth(p)
    }
    expect(p.unlockedWorlds).toEqual(UNLOCK_ORDER.filter((l) => !BLOCKED.has(l)))
    expect(p.dragons.length).toBeLessThanOrEqual(2)
    expect(rounds).toBeLessThanOrEqual(16)
  })

  it('keeps blocked lands closed, even when already open', () => {
    const p = { ...emptyProfile(), unlockedWorlds: [...UNLOCK_ORDER] }
    for (const l of BLOCKED) expect(isUnlocked(p, l)).toBe(false)
    expect(nextLand(p)).toBeUndefined()
  })

  it('keeps the crystals when every dragon is found and grown', () => {
    const dragons = DRAGONS.map((d, i) => ({ id: `${i}`, kind: d.id, name: 'X', hatchedAt: 0, stage: 'grown' as const }))
    const p = endRound({ ...emptyProfile(), dragons, goalCrystals: STEP_COST }, 'mehrzahl')
    expect(goalOf(p)).toEqual({ done: true })
    expect(p.pendingHatch).toBeUndefined()
    expect(p.goalCrystals).toBe(STEP_COST + ROUND_BONUS)
    expect(goalLeft(p)).toBe(0)
  })
})

describe('hatch', () => {
  it('names a baby dragon and opens the next land', () => {
    let p = endRound({ ...emptyProfile(), goalCrystals: STEP_COST }, 'mehrzahl')
    p = hatch(p, ' Funkel ', 1)
    expect(p.dragons).toEqual([{ id: 'd1', kind: DRAGONS[0].id, name: 'Funkel', hatchedAt: 1, stage: 'hatchling' }])
    expect(p.unlockedWorlds).toEqual(['mehrzahl', 'umlaut'])
    expect(p.pendingHatch).toBeUndefined()
  })
})

describe('growth moment', () => {
  it('waits to be shown and takes no further step meanwhile', () => {
    let p = endRound({ ...withDragon('hatchling'), goalCrystals: STEP_COST }, 'mehrzahl')
    expect(p.pendingGrowth).toEqual({ id: 'd', land: 'umlaut' })
    expect(stageBefore(p.dragons[0].stage)).toBe('hatchling')
    p = endRound({ ...p, goalCrystals: 5 * STEP_COST }, 'mehrzahl')
    expect(p.dragons[0].stage).toBe('young')
    p = endRound(seeGrowth(p), 'mehrzahl')
    expect(p.dragons[0].stage).toBe('grown')
    expect(p.pendingGrowth).toEqual({ id: 'd', land: 'einzahl' })
  })
})

describe('round left early', () => {
  it('readies the egg once Home sees a full goal, without a round bonus', () => {
    const p = addCrystals(emptyProfile(), 105)
    expect(stepDue(p)).toBe(true)
    const q = takeStep(p)
    expect(q.pendingHatch).toBe(DRAGONS[0].id)
    expect(q.goalCrystals).toBe(5)
    expect(q.rounds).toBe(0)
    expect(stepDue(q)).toBe(false)
  })

  it('grows the fed dragon one step at a time, each after it was shown', () => {
    let p = takeStep({ ...withDragon('hatchling'), goalCrystals: 2 * STEP_COST })
    expect(p.dragons[0].stage).toBe('young')
    expect(takeStep(p)).toBe(p)
    p = takeStep(seeGrowth(p))
    expect(p.dragons[0].stage).toBe('grown')
  })

  it('takes no step when the goal is not full or everything is grown', () => {
    expect(stepDue(addCrystals(emptyProfile(), STEP_COST - 1))).toBe(false)
    const dragons = DRAGONS.map((d, i) => ({ id: `d${i}`, kind: d.id, name: d.id, hatchedAt: 0, stage: 'grown' as const }))
    expect(stepDue({ ...emptyProfile(), dragons, goalCrystals: STEP_COST })).toBe(false)
  })
})

describe('living dragons (Part 6b): looks only, no rule', () => {
  const fed = (stage: 'hatchling' | 'young' | 'grown', word?: string): Profile => ({
    ...emptyProfile(),
    goalCrystals: 40,
    crystals: 140,
    dragons: [{ id: 'a', kind: 'perle', name: 'Perla', hatchedAt: 0, stage, ...(word ? { word } : {}) }],
  })

  it('gives the fed dragon its first firmly known word, and keeps it', () => {
    const p = learnWord(fed('hatchling'), 'Hüte')
    expect(p.dragons[0].word).toBe('Hüte')
    expect(learnWord(p, 'Körbe').dragons[0].word).toBe('Hüte')
  })

  it('leaves crystals, goal and lands alone, and skips a grown dragon or an egg', () => {
    const before = fed('young')
    const { dragons: _d, ...rest } = learnWord(before, 'Hüte')
    const { dragons: _b, ...was } = before
    expect(rest).toEqual(was)
    expect(learnWord(fed('grown'), 'Hüte')).toEqual(fed('grown'))
    expect(learnWord(emptyProfile(), 'Hüte')).toEqual(emptyProfile())
  })

  it('shows how close the goal is in three steps', () => {
    expect([0, 0.49, 0.5, 0.74, 0.75, 0.89, 0.9, 1].map(fillLevel)).toEqual([0, 0, 1, 1, 2, 2, 3, 3])
    expect(goalFill(fed('young'))).toBe(0.4)
    expect(goalFill({ ...fed('young'), goalCrystals: 130 })).toBe(1)
  })
})

describe('Walbucht (Part 16)', () => {
  it('is open from the start on every profile and never takes a growth step', () => {
    expect(isUnlocked(emptyProfile(), 'gross')).toBe(true)
    expect(isUnlocked({ ...emptyProfile(), unlockedWorlds: ['mehrzahl', 'umlaut'] }, 'gross')).toBe(true)
    expect(UNLOCK_ORDER).not.toContain('gross')
    expect(nextLand(emptyProfile())).toBe('umlaut')
    expect(ALWAYS_OPEN.has('gross')).toBe(true)
  })
})

describe('quiz penalty (Part 21)', () => {
  it('takes from the crystals and the goal, and counts what was taken', () => {
    const { profile, taken } = takeCrystals({ ...emptyProfile(), crystals: 50, goalCrystals: 20 }, 2)
    expect(taken).toBe(2)
    expect(profile.crystals).toBe(48)
    expect(profile.goalCrystals).toBe(18)
    expect(profile.lost).toBe(2)
    expect(takeCrystals(profile, 2).profile.lost).toBe(4)
  })

  it('never takes more than the child still holds (after shopping)', () => {
    const { profile, taken } = takeCrystals({ ...emptyProfile(), crystals: 1, spent: 60, goalCrystals: 40 }, 2)
    expect(taken).toBe(1)
    expect(profile).toMatchObject({ crystals: 0, goalCrystals: 39, lost: 1 })
    expect(takeCrystals(profile, 2).taken).toBe(0)
  })

  it('never takes more than the goal holds', () => {
    const one = takeCrystals({ ...emptyProfile(), crystals: 101, goalCrystals: 1 }, 2)
    expect(one.taken).toBe(1)
    expect(one.profile.goalCrystals).toBe(0)
    expect(one.profile.crystals).toBe(100)
    const empty = takeCrystals(one.profile, 2)
    expect(empty.taken).toBe(0)
    expect(empty.profile).toBe(one.profile)
  })

  it('never undoes a step: a ready egg, a growth and the open lands stay', () => {
    const p: Profile = {
      ...withDragon('young'),
      crystals: 300,
      goalCrystals: 0,
      pendingHatch: 'perle',
      pendingGrowth: { id: 'd', land: 'luecke' },
    }
    const { profile, taken } = takeCrystals(p, 2)
    expect(taken).toBe(0)
    expect(profile.dragons).toEqual(p.dragons)
    expect(profile.unlockedWorlds).toEqual(p.unlockedWorlds)
    expect(profile.pendingHatch).toBe('perle')
    expect(profile.pendingGrowth).toEqual(p.pendingGrowth)
  })

  it('a full goal that drops below the step cost takes no step at the end of the round', () => {
    const full = { ...emptyProfile(), crystals: STEP_COST - ROUND_BONUS, goalCrystals: STEP_COST - ROUND_BONUS }
    expect(endRound(full).pendingHatch).toBeDefined()
    expect(endRound(takeCrystals(full, 2).profile).pendingHatch).toBeUndefined()
  })
})
