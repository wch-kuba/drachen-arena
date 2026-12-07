import { describe, expect, it } from 'vitest'
import { ARMOR_PRICES, ARMOR_STEPS, LAIR, POWERS } from '../content/market.ts'
import {
  armorStep,
  armorWorn,
  buy,
  buyArmor,
  canBuy,
  checkArmor,
  earned,
  guardOf,
  setGuard,
  nextArmor,
  owns,
  place,
  setPower,
  wearArmor,
  type HasArmorArt,
} from './market.ts'
import { addCrystals } from './rewards.ts'
import { emptyProfile } from './storage.ts'
import type { Dragon, Profile } from './types.ts'

const dragon = (kind: string, stage: Dragon['stage']): Dragon => ({ id: `d-${kind}`, kind, name: kind, hatchedAt: 1, stage })
const rich = (crystals: number, more: Partial<Profile> = {}): Profile => ({
  ...emptyProfile(),
  crystals,
  goalCrystals: 40,
  dragons: [dragon('perle', 'grown'), dragon('auster', 'young')],
  unlockedWorlds: ['mehrzahl', 'umlaut', 'einzahl'],
  ...more,
})
const allArt: HasArmorArt = () => true
const noArt: HasArmorArt = () => false

/** What buying must never change: the goal, dragons and lands. */
const untouched = (p: Profile) => ({ goalCrystals: p.goalCrystals, dragons: p.dragons, unlockedWorlds: p.unlockedWorlds })

describe('catalog', () => {
  it('has unique ids and positive prices', () => {
    const ids = [...LAIR, ...POWERS].map((t) => t.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect([...LAIR, ...POWERS].every((t) => t.price > 0)).toBe(true)
    expect(ARMOR_STEPS).toBe(4)
    expect([...ARMOR_PRICES]).toEqual([...ARMOR_PRICES].sort((a, b) => a - b))
  })

  it('has the Christmas tree for the hoard chamber', () => {
    expect(LAIR.some((t) => t.id === 'christmas-tree')).toBe(true)
  })
})

describe('buying', () => {
  it('lowers the crystals shown, counts them as spent, and leaves goal, dragons and lands alone', () => {
    const p = rich(500)
    const q = buy(p, 'clam-bed')
    expect(q.crystals).toBe(500 - 120)
    expect(q.spent).toBe(120)
    expect(earned(q)).toBe(earned(p))
    expect(untouched(q)).toEqual(untouched(p))
    expect(owns(q, 'clam-bed')).toBe(true)
  })

  it('refuses without enough crystals, twice, or an unknown thing', () => {
    const p = rich(100)
    expect(canBuy(p, 'clam-bed')).toBe(false)
    expect(buy(p, 'clam-bed')).toBe(p)
    const q = buy(rich(1000), 'fire')
    expect(buy(q, 'fire')).toBe(q)
    expect(buy(q, 'nonsense')).toBe(q)
  })

  it('puts a new item into an empty spot, but never replaces what stands there', () => {
    const a = buy(rich(1000), 'clam-bed')
    expect(a.lair?.bed).toBe('clam-bed')
    const b = buy(a, 'fur-slab')
    expect(b.lair?.bed).toBe('clam-bed')
    expect(place(b, 'bed', 'fur-slab').lair?.bed).toBe('fur-slab')
  })

  it('places only owned items in their own spot, and can clear a spot', () => {
    const p = buy(rich(1000), 'christmas-tree')
    expect(place(p, 'bed', 'christmas-tree')).toBe(p)
    expect(place(p, 'floor', 'coral-throne')).toBe(p)
    expect(place(p, 'floor', undefined).lair?.floor).toBeUndefined()
  })

  it('makes the first power the one shown and switches only to owned powers', () => {
    const p = buy(buy(rich(1000), 'fire'), 'ice')
    expect(p.power).toBe('fire')
    expect(setPower(p, 'ice').power).toBe('ice')
    expect(setPower(p, 'lightning')).toBe(p)
    expect(setPower(p, undefined).power).toBeUndefined()
  })

  it('keeps earned() going up when crystals come in after a purchase', () => {
    const p = addCrystals(buy(rich(500), 'clam-bed'), 30)
    expect(earned(p)).toBe(530)
    expect(p.goalCrystals).toBe(70)
  })
})

describe('armor', () => {
  it('is only for grown dragons', () => {
    expect(checkArmor(rich(5000), 'auster', allArt)).toBe('not-grown')
    expect(checkArmor(rich(5000), 'wal', allArt)).toBe('not-grown')
    expect(buyArmor(rich(5000), 'auster', allArt).armor).toBeUndefined()
  })

  it('waits for its picture (made when the dragon grows)', () => {
    const p = rich(5000)
    expect(checkArmor(p, 'perle', noArt)).toBe('no-art')
    expect(buyArmor(p, 'perle', noArt)).toBe(p)
  })

  it('is bought step by step, worn at once, and costs the step price', () => {
    let p = rich(5000)
    for (let n = 1; n <= ARMOR_STEPS; n++) {
      expect(nextArmor(p, 'perle')).toBe(n)
      const before = p.crystals
      p = buyArmor(p, 'perle', allArt)
      expect(armorStep(p, 'perle')).toBe(n)
      expect(armorWorn(p, 'perle')).toBe(n)
      expect(before - p.crystals).toBe(ARMOR_PRICES[n - 1])
    }
    expect(checkArmor(p, 'perle', allArt)).toBe('all-done')
    expect(p.spent).toBe(ARMOR_PRICES.reduce((a, b) => a + b, 0))
    expect(untouched(p)).toEqual(untouched(rich(5000)))
  })

  it('says when there are too few crystals', () => {
    expect(checkArmor(rich(149), 'perle', allArt)).toBe('too-few')
    expect(checkArmor(rich(150), 'perle', allArt)).toBe('ok')
  })

  it('can be taken off (the dragon sleeps again) and put back on', () => {
    const p = buyArmor(rich(1000), 'perle', allArt)
    const off = wearArmor(p, 'perle', false)
    expect(armorWorn(off, 'perle')).toBe(0)
    expect(armorStep(off, 'perle')).toBe(1)
    expect(armorWorn(wearArmor(off, 'perle', true), 'perle')).toBe(1)
    expect(wearArmor(rich(1000), 'perle', true)).toEqual(rich(1000))
  })
})

describe('Hort-Wächter', () => {
  it('is the newest grown dragon until the child picks one', () => {
    const p = rich(0, { dragons: [dragon('perle', 'grown'), dragon('auster', 'grown'), dragon('strudel', 'young')] })
    expect(guardOf(p)).toBe('auster')
    expect(guardOf(setGuard(p, 'perle'))).toBe('perle')
  })

  it('can only be a grown dragon, and there is none without one', () => {
    const p = rich(0)
    expect(setGuard(p, 'auster')).toBe(p)
    expect(guardOf(rich(0, { dragons: [dragon('perle', 'young')] }))).toBeUndefined()
  })
})
