// Checks the seed content against the rules the exercises rely on.

import { describe, expect, it } from 'vitest'
import { SEED } from './seed.ts'
import { ARENA } from './arena-words.ts'
import { DRAGON_LOOKS, LAND_PROMPTS, PICTURE_PROMPTS } from './picture-prompts.ts'
import { DRAGONS } from './dragons.ts'
import { LANDS } from '../lands.ts'
import { gapParts, isGapSentence, isSentence, lautOf, pearlVowel, targetVowel, umlautChange, units } from '../engine/words.ts'
import type { ExerciseType } from '../engine/types.ts'

const of = (t: ExerciseType) => SEED.filter((i) => i.type === t)

describe('seed', () => {
  it('has unique ids and 150–420 items (Part 15 added two lands, Parts 16 and 17 one each)', () => {
    expect(new Set(SEED.map((i) => i.id)).size).toBe(SEED.length)
    expect(SEED.length).toBeGreaterThanOrEqual(150)
    expect(SEED.length).toBeLessThanOrEqual(420)
  })

  it('has enough items per exercise', () => {
    const laute = of('laute')
    expect(laute.filter((i) => !isSentence(i))).toHaveLength(13)
    expect(laute.filter(isSentence).length).toBeGreaterThanOrEqual(20)
    expect(of('mehrzahl').length).toBeGreaterThanOrEqual(40)
    expect(of('luecke').length).toBeGreaterThanOrEqual(40)
    expect(of('kurzlang').length).toBeGreaterThanOrEqual(30)
    expect(of('ie').length).toBeGreaterThanOrEqual(30)
  })

  it('Laute: every sound has a class, every sentence has all three', () => {
    for (const i of of('laute').filter((i) => !isSentence(i))) expect(lautOf(i.prompt)).toBe(i.answer)
    const kinds = new Set(of('laute').filter(isSentence).flatMap((i) => units(i.prompt).map((u) => u.laut)))
    expect([...kinds].sort()).toEqual(['Selbstlaut', 'Umlaut', 'Zwielaut', undefined].sort())
  })

  it('Mehrzahl: at least half are umlaut plurals, tagged by their vowel change', () => {
    const items = of('mehrzahl')
    for (const i of items) {
      expect(i.prompt).toMatch(/^(der|die|das) [A-ZÄÖÜ]/)
      expect(!!umlautChange(i.prompt, i.answer)).toBe(!!i.tags?.includes('umlaut-plural'))
    }
    expect(items.filter((i) => i.tags?.includes('umlaut-plural')).length * 2).toBeGreaterThanOrEqual(items.length)
  })

  it('Lücke: one gap, filled by a vowel, umlaut or group', () => {
    for (const i of of('luecke')) {
      expect(i.prompt.split('_')).toHaveLength(2)
      expect(['a', 'e', 'i', 'o', 'u', 'ä', 'ö', 'ü', 'ie', 'ei', 'ai', 'au', 'eu', 'äu']).toContain(i.answer)
      expect(i.prompt.startsWith('_')).toBe(false) // a capital gap would need a capital answer
      expect(gapParts(i.prompt).join(i.answer)).toMatch(/^[A-ZÄÖÜ][a-zäöüß]+$/)
    }
  })

  it('Kurz/lang: answer is kurz or lang, ie and doubled vowels are long', () => {
    for (const i of of('kurzlang')) {
      expect(['kurz', 'lang']).toContain(i.answer)
      const v = targetVowel(i.prompt, i.at)
      if (v.len === 2) expect(i.answer).toBe('lang')
    }
  })

  it('ie: ie words plus short-i words to tell apart, each its own answer', () => {
    const items = of('ie')
    for (const i of items) {
      expect(i.answer).toBe(i.prompt)
      if (i.tags?.includes('short-i')) {
        expect(i.prompt).not.toContain('ie')
        expect(i.prompt.toLowerCase()).toContain('i')
      } else expect(i.prompt).toContain('ie')
    }
    expect(items.filter((i) => i.tags?.includes('short-i')).length).toBeGreaterThanOrEqual(10)
  })

  it('lists the school-test misses', () => {
    const missed = SEED.filter((i) => i.tags?.includes('missed-on-test')).map((i) => i.id)
    expect(missed.sort()).toEqual(
      ['mz-hut', 'mz-laus', 'mz-korb', 'mz-wand', 'ub-hut', 'ub-laus', 'ub-korb', 'ub-wand', 'ez-hut', 'ez-laus', 'ez-korb', 'ez-wand', 'lu-muetze', 'lu-birne', 'lu-kirsche', 'lu-koenig'].sort(),
    )
  })

  it('gives every Austernbank word an a, o, u or au to decide on', () => {
    for (const i of SEED.filter((x) => x.type === 'umlaut')) {
      const v = pearlVowel(i)
      expect(['a', 'o', 'u', 'au'], i.id).toContain(v.from)
      if (v.to) expect(i.answer.toLowerCase(), i.id).toContain(v.to)
    }
  })

  it('gives every Strudel word its article and a picture of many', () => {
    for (const i of SEED.filter((x) => x.type === 'einzahl')) {
      expect(i.article, i.id).toMatch(/^(der|die|das)$/)
      expect(i.image, i.id).toMatch(/-viele$/)
    }
  })

  it('gives every picture word a picture description, and no extras', () => {
    // Land items and the Arena's Fehlerzauber words (Part 18) share the word pictures.
    const keys = new Set([...SEED, ...ARENA].flatMap((i) => (i.image ? [i.image] : [])))
    for (const t of ['mehrzahl', 'luecke'] as const) expect(of(t).every((i) => i.image)).toBe(true)
    expect([...keys].sort()).toEqual(Object.keys(PICTURE_PROMPTS).sort())
  })

  it('Flaschenpost: both formats, the answer among distinct options, one gap', () => {
    const items = of('lesen')
    const gap = items.filter(isGapSentence)
    const end = items.filter((i) => !isGapSentence(i))
    expect(gap.length).toBeGreaterThanOrEqual(60)
    expect(end.length).toBeGreaterThanOrEqual(20)
    for (const i of items) {
      expect(i.options, i.id).toContain(i.answer)
      expect(new Set(i.options).size, i.id).toBe(i.options!.length)
    }
    for (const i of gap) {
      expect(i.prompt.split('_'), i.id).toHaveLength(2)
      expect(i.options, i.id).toHaveLength(2)
      expect(i.image, i.id).toBeUndefined()
    }
    for (const i of end) {
      expect(i.options, i.id).toHaveLength(3)
      expect(i.image, i.id).toBe(`satz-${i.id.slice(3)}`)
      for (const o of i.options!) expect(o, i.id).toMatch(/^[a-zäöüß].*\.$/)
    }
  })

  it('describes every dragon and land for the art', () => {
    expect(Object.keys(DRAGON_LOOKS).sort()).toEqual(DRAGONS.map((d) => d.id).sort())
    expect(Object.keys(LAND_PROMPTS).sort()).toEqual([...LANDS.map((l) => l.id), 'map'].sort())
  })

  it('Walbucht: short words with a kind, nouns groß, the rest klein, both answers common', () => {
    const items = SEED.filter((i) => i.type === 'gross')
    expect(items.length).toBeGreaterThanOrEqual(24)
    for (const i of items) {
      expect(i.kind).toBeDefined()
      expect(i.answer).toBe(i.kind === 'Nomen' ? 'groß' : 'klein')
      // Written as it is spelled: nouns with a capital, the rest small.
      expect(i.prompt[0] === i.prompt[0].toUpperCase()).toBe(i.kind === 'Nomen')
      expect(i.prompt).not.toMatch(/\s/)
      expect([...i.prompt].length).toBeLessThanOrEqual(9)
    }
    const big = items.filter((i) => i.answer === 'groß').length
    expect(big / items.length).toBeGreaterThan(0.35)
    expect(big / items.length).toBeLessThan(0.65)
  })
})
