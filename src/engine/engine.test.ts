import { describe, expect, it } from 'vitest'
import { TEST_ITEMS } from '../content/test-items.ts'
import { crystalsFor, firstTry, miss, revealCount, startAttempt, submit } from './attempt.ts'
import { check } from './check.ts'
import { BOX_INTERVAL, MAX_BOX1, pickRound, record } from './leitner.ts'
import { answer, chargeLoss, next, roundCrystals, startRound } from './round.ts'
import type { Item, Progress } from './types.ts'

const item = (answer: string, prompt = 'der Hut'): Item => ({
  id: answer,
  type: 'mehrzahl',
  prompt,
  answer,
  source: 'seed',
  active: true,
})

describe('check', () => {
  it('accepts an exact answer', () => expect(check('Hüte', 'Hüte').kind).toBe('right'))
  it('trims and normalizes Unicode', () => {
    expect(check('  Hüte ', 'Hüte').kind).toBe('right')
  })
  it('flags a lowercase noun as almost right', () => {
    expect(check('hüte', 'Hüte')).toEqual({ kind: 'almost', reason: 'noun-case', flag: [0] })
  })
  it('flags other capital mistakes', () => {
    expect(check('HÜTE', 'Hüte')).toMatchObject({ kind: 'almost', reason: 'case', flag: [1, 2, 3] })
  })
  it('accepts and strips an article', () => {
    expect(check('die Hüte', 'Hüte').kind).toBe('right')
    expect(check('Die hüte', 'Hüte').kind).toBe('almost')
  })
  it('rejects wrong spelling', () => expect(check('Hauten', 'Hüte').kind).toBe('wrong'))
})

describe('attempt and hints', () => {
  const hut = item('Hüte')
  it('grows the hint with each wrong try, up to the full answer', () => {
    let a = startAttempt()
    a = submit(a, hut, 'Hute')
    expect(a.hint).toBe(1)
    a = submit(a, hut, 'Hüten')
    expect(a.hint).toBe(2)
    a = submit(a, hut, 'Hauten')
    expect(a.hint).toBe(3)
    expect(a.lastWrong).toBe('Hauten')
    a = submit(a, hut, 'Hüte')
    expect(a.done).toBe(true)
    expect(crystalsFor(a, hut)).toBe(1)
  })
  it('almost right is not a wrong try', () => {
    let a = submit(startAttempt(), hut, 'hüte')
    expect(a.wrongs).toBe(0)
    a = submit(a, hut, 'Hüte')
    expect(crystalsFor(a, hut)).toBe(3)
  })
  it('reveals up to the changed vowel, at most half the word', () => {
    expect(revealCount(item('Hüte'))).toBe(2)
    expect(revealCount(item('Körbe', 'der Korb'))).toBe(2)
    expect(revealCount(item('Hunde', 'der Hund'))).toBe(2)
    expect(revealCount(item('ü', 'M_tze'))).toBe(0)
  })
})

describe('leitner', () => {
  const now = 100 * 24 * 60 * 60 * 1000
  it('moves up on first try, back to box 1 on a wrong try', () => {
    const p = record(undefined, true, now)
    expect(p.box).toBe(2)
    expect(record({ ...p, box: 4 }, false, now, 'Hute')).toMatchObject({ box: 1, wrong: 1, lastWrong: 'Hute' })
    expect(record({ ...p, box: 5 }, true, now).box).toBe(5)
  })

  it('picks due items first, then new ones, then resting ones', () => {
    const items = TEST_ITEMS.filter((i) => i.type === 'mehrzahl')
    const progress: Record<string, Progress> = {}
    // 3 due (box 3, rested longer than 3 days), 2 box 2 seen today, 5 resting high.
    items.slice(0, 3).forEach((i) => (progress[i.id] = { box: 3, lastSeen: now - BOX_INTERVAL[3] - 1, correct: 1, wrong: 0 }))
    items.slice(3, 5).forEach((i) => (progress[i.id] = { box: 2, lastSeen: now - 1000, correct: 1, wrong: 0 }))
    items.slice(5, 10).forEach((i) => (progress[i.id] = { box: 5, lastSeen: now - 1000, correct: 4, wrong: 0 }))
    const round = pickRound(items, progress, 'mehrzahl', now)
    const ids = new Set(round.map((i) => i.id))
    expect(round).toHaveLength(10)
    for (const i of items.slice(0, 5)) expect(ids.has(i.id)).toBe(true) // due, then box 2 before box 5
    for (const i of items.slice(10)) expect(ids.has(i.id)).toBe(true) // the new ones
  })

  it('brings in new words instead of replaying the last round', () => {
    const items = Array.from({ length: 40 }, (_, k) => item(`W${k}`))
    const progress: Record<string, Progress> = {}
    let t = now
    const seenIds = new Set<string>()
    let prev = new Set<string>()
    for (let r = 0; r < 4; r++) {
      const round = pickRound(items, progress, 'mehrzahl', t)
      const ids = new Set(round.map((i) => i.id))
      const repeats = [...ids].filter((id) => prev.has(id))
      expect(repeats.length).toBeLessThanOrEqual(2) // only the 2 missed words come back
      round.forEach((i, k) => {
        seenIds.add(i.id)
        progress[i.id] = record(progress[i.id], k >= 2, t)
      })
      prev = ids
      t += 60_000
    }
    expect(seenIds.size).toBeGreaterThanOrEqual(34)
  })

  it('caps box-1 words so a bad round does not repeat whole', () => {
    const items = Array.from({ length: 30 }, (_, k) => item(`W${k}`))
    const progress: Record<string, Progress> = {}
    items.slice(0, 10).forEach((i) => (progress[i.id] = { box: 1, lastSeen: now - 1000, correct: 0, wrong: 1 }))
    const round = pickRound(items, progress, 'mehrzahl', now)
    expect(round.filter((i) => progress[i.id]).length).toBe(MAX_BOX1)
    // With nothing else to play, box 1 still fills the round.
    expect(pickRound(items.slice(0, 10), progress, 'mehrzahl', now)).toHaveLength(10)
  })

  it('puts tagged mistakes first among new items', () => {
    const plain = TEST_ITEMS.filter((i) => i.type === 'mehrzahl').map((i) => ({ ...i, tags: [] }))
    const missed = { ...plain[0], id: 'missed', tags: ['missed-on-test'] }
    const umlaut = { ...plain[1], id: 'umlaut', tags: ['umlaut-plural'] }
    const items = [...plain.slice(2), umlaut, missed]
    for (let k = 0; k < 20; k++) {
      const ids = pickRound(items, {}, 'mehrzahl', now, 2).map((i) => i.id)
      expect(ids.sort()).toEqual(['missed', 'umlaut'])
    }
  })

  it('skips inactive items and other types', () => {
    const items = [{ ...TEST_ITEMS[0], active: false }, { ...TEST_ITEMS[1], type: 'ie' as const }, TEST_ITEMS[2]]
    expect(pickRound(items, {}, 'mehrzahl', now).map((i) => i.id)).toEqual([TEST_ITEMS[2].id])
  })
})

describe('round', () => {
  it('runs 10 items end to end and counts crystals', () => {
    let r = startRound(TEST_ITEMS.slice(0, 10))
    const finished = []
    for (let k = 0; k < 10; k++) {
      const it = r.items[r.index]
      if (k === 0) r = answer(r, 'Falsch').round // one hint on the first item
      const res = answer(r, it.answer)
      r = res.round
      finished.push(res.finished)
      r = next(r)
    }
    expect(finished.every(Boolean)).toBe(true)
    expect(roundCrystals(r)).toBe(2 + 9 * 3)
    expect(r.index).toBe(10)
  })
})

describe('spoken texts', async () => {
  const { spokenTexts, askParts } = await import('../content/speech.ts')
  it('lists every instruction, prompt and answer once', () => {
    const texts = spokenTexts(TEST_ITEMS)
    expect(texts).toContain('Schreib die Mehrzahl.')
    expect(texts).toContain('der Hut')
    expect(texts).toContain('Hüte')
    expect(texts).toContain('Tipp: Aus u wird ü.')
    expect(texts).toContain('Mütze')
    expect(texts).not.toContain('Hut')
    expect(new Set(texts).size).toBe(texts.length)
    for (const p of askParts(TEST_ITEMS[0])) expect(texts).toContain(p)
  })

  it('splits narrator lines from words', async () => {
    const { spokenRoles } = await import('../content/speech.ts')
    const { narrator, words } = spokenRoles(TEST_ITEMS)
    expect(narrator).toContain('Schreib die Mehrzahl.')
    expect(narrator).toContain('Tipp: Aus u wird ü.')
    expect(narrator).toContain('Stark gemacht!')
    expect(words).toContain('der Hut')
    expect(words).toContain('Hüte')
    expect(words).toContain('Mütze')
    expect(words).toContain('ei')
    expect(words.some((w) => narrator.includes(w))).toBe(false)
  })
})

describe('pearl decision (Part 15)', () => {
  it('counts a wrong decision for the crystals but not for the typing hints', () => {
    const hut: Item = { id: 'x', type: 'umlaut', prompt: 'der Hut', answer: 'Hüte', source: 'seed', active: true }
    let a = miss(startAttempt())
    expect(a.hint).toBe(0)
    expect(a.mistakes).toEqual(['umlaut'])
    a = submit(a, hut, 'Hüte')
    expect(a.done).toBe(true)
    // The wrong tap was charged on its own (Part 21); the typing still pays.
    expect(crystalsFor(a, hut)).toBe(2)
    expect(firstTry(a)).toBe(false)
  })
})

describe('quiz penalty (Part 21)', () => {
  const ei: Item = { id: 'ei', type: 'laute', prompt: 'ei', answer: 'Zwielaut', source: 'seed', active: true }
  const hut = item('Hüte')

  it('pays a quiz only when right on the first try', () => {
    expect(crystalsFor(submit(startAttempt(), ei, 'Zwielaut'), ei)).toBe(3)
    let a = submit(startAttempt(), ei, 'Umlaut')
    a = submit(a, ei, 'Zwielaut')
    expect(crystalsFor(a, ei)).toBe(0)
    a = submit(submit(submit(startAttempt(), ei, 'Umlaut'), ei, 'Selbstlaut'), ei, 'Zwielaut')
    expect(crystalsFor(a, ei)).toBe(0)
  })

  it('charges every wrong tap in a quiz, and nothing in a typed task', () => {
    let r = startRound([ei, hut])
    let res = answer(r, 'Umlaut')
    expect(res.charged).toBe(true)
    res = answer(res.round, 'Selbstlaut')
    expect(res.charged).toBe(true)
    res = answer(res.round, 'Zwielaut')
    expect(res.charged).toBe(false)
    expect(res.finished?.crystals).toBe(0)
    r = next(res.round)
    res = answer(r, 'Hute')
    expect(res.charged).toBe(false)
    res = answer(res.round, 'hüte')
    expect(res.charged).toBe(false)
    res = answer(res.round, 'Hüte')
    expect(res.finished?.crystals).toBe(2)
  })

  it('counts what was really taken for the summary', () => {
    const r = chargeLoss(chargeLoss(startRound([ei]), 2), 1)
    expect(r.lost).toBe(3)
    expect(startRound([ei]).lost).toBe(0)
  })
})

describe('fresh rounds in the plural lands', () => {
  // The decision must matter from the first round: some words keep their vowel.
  it('mixes plain plurals in, with the school-test misses still first', async () => {
    const { SEED } = await import('../content/seed.ts')
    for (const type of ['mehrzahl', 'umlaut', 'einzahl'] as const) {
      for (let seed = 1; seed <= 20; seed++) {
        let r = seed
        const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280)
        const round = pickRound(SEED, {}, type, 0, 10, rand)
        const plain = round.filter((i) => !i.tags?.includes('umlaut-plural') && !i.tags?.includes('missed-on-test'))
        const missed = round.filter((i) => i.tags?.includes('missed-on-test'))
        expect(plain.length, `${type} seed ${seed}`).toBeGreaterThanOrEqual(3)
        expect(missed.length, `${type} seed ${seed}`).toBe(4)
      }
    }
  })
})
