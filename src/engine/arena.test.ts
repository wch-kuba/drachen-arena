import { describe, expect, it } from 'vitest'
import { ARENA, ARENA_WORDS, FANGZAHN_WORDS, SENTENCES } from '../content/arena-words.ts'
import { hasPicture } from '../ui/WordPicture.tsx'
import { MONSTERS } from '../content/monsters.ts'
import { SEED } from '../content/seed.ts'
import { ARENA_TYPES, block, isBeaten, ownSpells, pickArena, pickFor, stageMarks, stageOf, startFight, strike } from './arena.ts'
import { bare, sentenceWords, spellOf } from './words.ts'
import { pickRound } from './leitner.ts'
import { arenaOpen, beatMonster, endRound } from './rewards.ts'
import type { Result } from './round.ts'
import { isNearMiss, misspell } from './spell.ts'
import { emptyProfile } from './storage.ts'
import type { Item, Progress } from './types.ts'

const seen = (p: Partial<Progress> = {}): Progress => ({ box: 1, lastSeen: 1, correct: 0, wrong: 1, ...p })
const result = (crystals: number): Result => ({ id: 'x', firstTry: crystals === 3, crystals, mistakes: [] })

describe('misspell', () => {
  it('makes one mistake in the pattern place', () => {
    expect(misspell('Schnecke', 'ck')).toBe('Schneke')
    expect(misspell('Straße', 'sz')).toBe('Strasse')
    expect(misspell('Eule', 'eu')).toBe('Oile')
    expect(misspell('Christbaum', 'chk')).toBe('Kristbaum')
    expect(misspell('lieben', 'ie')).toBe('liben')
  })

  it('never turns a word into another real word', () => {
    expect(misspell('Klinke', 'nk', new Set(['klinge']))).toBe('Klincke')
  })

  it('changes every Arena word, never into a known word', () => {
    const words = new Set(ARENA_WORDS.map((w) => w.word.toLowerCase()))
    for (const i of ARENA.filter((x) => x.type === 'fehler')) {
      expect(i.prompt, i.answer).not.toBe(i.answer)
      expect(words.has(i.prompt.toLowerCase()), i.prompt).toBe(false)
      expect(i.hint, i.answer).toBeTruthy()
    }
  })

  it('has a Satzfalle sentence for every word, the spell in its place and nowhere else', () => {
    expect(ARENA_WORDS.filter((w) => SENTENCES[w.word]?.split('_').length !== 2).map((w) => w.word)).toEqual([])
    const traps = ARENA.filter((i) => i.type === 'satz')
    expect(traps).toHaveLength(ARENA_WORDS.length)
    for (const i of traps) {
      const spell = spellOf(i)!
      expect(spell, i.answer).not.toBe(i.answer)
      expect(sentenceWords(i).filter((t) => bare(t) === spell), i.prompt).toHaveLength(1)
      expect(sentenceWords(i).length, i.prompt).toBeLessThanOrEqual(7)
    }
  })

  it('has unique Arena ids, none shared with the seed', () => {
    const ids = [...SEED, ...ARENA].map((i) => i.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('isNearMiss', () => {
  it('takes real tries, not the word or junk', () => {
    expect(isNearMiss('Hauten', 'Hüte')).toBe(true)
    expect(isNearMiss('hüte', 'Hüte')).toBe(false)
    expect(isNearMiss('x', 'Schnecke')).toBe(false)
    expect(isNearMiss(undefined, 'Hüte')).toBe(false)
  })
})

describe('Arena round', () => {
  const plural: Item = { id: 'mz-hut', type: 'mehrzahl', prompt: 'der Hut', answer: 'Hüte', source: 'seed', active: true }

  it('pickRound takes several types', () => {
    const items = [...ARENA.filter((i) => i.type === 'fehler').slice(0, 3), plural]
    const r = pickRound(items, {}, ['fehler', 'mehrzahl'], 0)
    expect(r).toHaveLength(4)
  })

  it("turns a land word's stored mistake into a spell, first in the round", () => {
    const progress = { 'mz-hut': seen({ lastWrong: 'Hauten' }) }
    const own = ownSpells([plural], progress)
    expect(own).toEqual([expect.objectContaining({ id: 'fehler~mz-hut', type: 'fehler', prompt: 'Hauten', answer: 'Hüte' })])
    const round = pickArena([...ARENA, plural], progress, 0, 3)
    expect(round.map((i) => i.id)).toContain('fehler~mz-hut')
  })

  it("shows an Arena word's own stored mistake as its spell", () => {
    const item = ARENA.find((i) => i.answer === 'Schnecke')!
    const round = pickArena([item], { [item.id]: seen({ lastWrong: 'Schnäke' }) }, 0)
    expect(round[0].prompt).toBe('Schnäke')
  })

  it('plays only Arena formats, all three, never one word twice', () => {
    const round = pickArena([...SEED, ...ARENA], {}, 0)
    expect(round).toHaveLength(10)
    expect(round.every((i) => ARENA_TYPES.includes(i.type))).toBe(true)
    expect(new Set(round.map((i) => i.answer)).size).toBe(10)
    const types = new Set(Array.from({ length: 5 }, () => pickArena([...SEED, ...ARENA], {}, 0)).flat().map((i) => i.type))
    expect(types).toEqual(new Set(ARENA_TYPES))
  })

  it("keeps the child's own mistakes in the round", () => {
    const plural: Item = { id: 'mz-hut', type: 'mehrzahl', prompt: 'der Hut', answer: 'Hüte', source: 'seed', active: true }
    for (let k = 0; k < 10; k++) {
      const round = pickArena([...ARENA, plural], { 'mz-hut': seen({ lastWrong: 'Hauten' }) }, 0)
      expect(round.map((i) => i.id)).toContain('fehler~mz-hut')
    }
  })
})

describe('fight', () => {
  it('always beats the monster on the last item, blocks cost nothing', () => {
    let f = startFight(3)
    f = block(f)
    expect(f.hp).toBe(3)
    f = strike(f, result(1))
    expect(f.last).toBe('small')
    f = strike(f, result(2))
    expect(isBeaten(f)).toBe(false)
    f = strike(f, result(3))
    expect(f.last).toBe('crit')
    expect(isBeaten(f)).toBe(true)
  })
})

describe('Arena rewards', () => {
  it('pays the round bonus and keeps the last land', () => {
    const p = { ...emptyProfile(), lastLand: 'ie' as const }
    const after = endRound(p)
    expect(after.lastLand).toBe('ie')
    expect(after.crystals).toBe(p.crystals + 10)
  })

  it('a monster becomes a trophy once', () => {
    const p = beatMonster(beatMonster(emptyProfile(), 'krake'), 'krake')
    expect(p.trophies).toEqual(['krake'])
  })
})

describe('Fangzahn (Part 19)', () => {
  const fangzahn = MONSTERS.find((m) => m.id === 'fangzahn')!
  const hoeren = ARENA.filter((i) => i.type === 'hoeren')

  it('has exactly the school list of 2026-12-02: no Fluss, Christina in, each word once', () => {
    const words = FANGZAHN_WORDS.map((w) => w.word)
    expect(words).toContain('Christina')
    expect(words).toContain('Floß')
    expect(words).not.toContain('Fluss')
    expect(new Set(words).size).toBe(words.length)
    expect(words).toHaveLength(90)
    expect(hoeren.map((i) => i.answer)).toEqual(words)
  })

  it('casts only Hördiktat, with no rule hint', () => {
    const round = pickFor(fangzahn, [...SEED, ...ARENA], {}, 0)
    expect(round.length).toBe(10)
    expect(round.every((i) => i.type === 'hoeren' && !i.hint)).toBe(true)
  })

  it('is open from the start; the Tintenkrake needs a dragon', () => {
    expect(arenaOpen(emptyProfile(), fangzahn.fromStart)).toBe(true)
    expect(arenaOpen(emptyProfile(), false)).toBe(false)
  })
})

describe('damage stages', () => {
  it('break after a third and two thirds of the hits', () => {
    let f = startFight(10)
    const stages = []
    for (let i = 0; i < 10; i++) {
      f = strike(f, result(3))
      stages.push(stageOf(f))
    }
    expect(stages).toEqual([0, 0, 0, 1, 1, 1, 2, 2, 2, 2])
    expect(stageMarks(10)).toEqual([4, 7])
  })

  it('a short round still has every stage', () => {
    let f = startFight(3)
    const stages = [stageOf(f)]
    for (let i = 0; i < 3; i++) stages.push(stageOf((f = strike(f, result(1)))))
    expect(stages).toEqual([0, 1, 2, 2])
  })
})

describe('arena pictures (Part 19)', () => {
  it('every Fehlerzauber and Hördiktat task has a picture that exists', () => {
    const missing = ARENA.filter((i) => (i.type === 'fehler' || i.type === 'hoeren') && !hasPicture(i.image)).map((i) => i.id)
    expect(missing).toEqual([])
  })
})
