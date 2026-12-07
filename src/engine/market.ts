// The Drachenmarkt (plan/v1-22-drachenmarkt.md). Pure functions on the profile; the game hook saves.
// Buying lowers the crystals shown on Home and adds to `spent`. It never touches the goal
// (`goalCrystals`), dragons or lands, so the egg, growth and lands keep their pace.
// A function that is asked for something not allowed returns the profile unchanged.

import { ARMOR_PRICES, ARMOR_STEPS, LAIR, POWERS } from '../content/market.ts'
import type { LairSpot, Profile } from './types.ts'

/** Every crystal ever earned: those on Home, those spent here, those taken for wrong taps
 *  (Part 21). Only ever goes up: the hoard pile and the sync leader use it. */
export const earned = (p: Pick<Profile, 'crystals' | 'spent' | 'lost'>): number => p.crystals + (p.spent ?? 0) + (p.lost ?? 0)

const thing = (id: string) => LAIR.find((t) => t.id === id) ?? POWERS.find((t) => t.id === id)
const isLair = (id: string) => LAIR.some((t) => t.id === id)

export const owns = (p: Profile, id: string): boolean => !!p.owned?.includes(id)

export const canBuy = (p: Profile, id: string): boolean => {
  const t = thing(id)
  return !!t && !owns(p, id) && p.crystals >= t.price
}

const pay = (p: Profile, n: number): Profile => ({ ...p, crystals: p.crystals - n, spent: (p.spent ?? 0) + n })

/**
 * Buy a hoard-chamber item or a power. A new item goes straight into its spot when the spot is
 * empty; the first power becomes the one shown.
 */
export function buy(p: Profile, id: string): Profile {
  if (!canBuy(p, id)) return p
  const next = { ...pay(p, thing(id)!.price), owned: [...(p.owned ?? []), id] }
  if (isLair(id)) {
    const spot = LAIR.find((t) => t.id === id)!.spot
    return next.lair?.[spot] ? next : { ...next, lair: { ...next.lair, [spot]: id } }
  }
  return next.power ? next : { ...next, power: id }
}

/** Put an owned item into its own spot, or clear the spot (`undefined`). */
export function place(p: Profile, spot: LairSpot, id: string | undefined): Profile {
  if (id === undefined) {
    const { [spot]: _gone, ...rest } = p.lair ?? {}
    return { ...p, lair: rest }
  }
  const t = LAIR.find((x) => x.id === id)
  if (!t || t.spot !== spot || !owns(p, id)) return p
  return { ...p, lair: { ...p.lair, [spot]: id } }
}

/** Choose the power shown on tap (an owned one), or none. */
export function setPower(p: Profile, id: string | undefined): Profile {
  if (id !== undefined && !(POWERS.some((x) => x.id === id) && owns(p, id))) return p
  return { ...p, power: id }
}

// ------------------------------------------------------------------------------------------------
// The Hort-Wächter: one grown dragon stands awake by the hoard on Home.

/** The guard's kind: the one the child picked while it is grown, else the newest grown dragon. */
export function guardOf(p: Profile): string | undefined {
  const grown = p.dragons.filter((d) => d.stage === 'grown')
  if (p.guard && grown.some((d) => d.kind === p.guard)) return p.guard
  return grown.at(-1)?.kind
}

/** Pick a grown dragon as the guard. */
export function setGuard(p: Profile, kind: string): Profile {
  return isGrown(p, kind) ? { ...p, guard: kind } : p
}

// ------------------------------------------------------------------------------------------------
// Armor: 4 steps per grown dragon, bought in order, each replaces the last.

/** Whether the picture of a dragon kind in an armor step exists (art is made when a dragon grows). */
export type HasArmorArt = (kind: string, step: number) => boolean

/** The highest step bought for this dragon kind, 0 for none. */
export const armorStep = (p: Profile, kind: string): number => p.armor?.[kind]?.step ?? 0

/** The step the dragon wears right now, 0 when it wears none (or has taken it off). */
export const armorWorn = (p: Profile, kind: string): number => (p.armor?.[kind]?.off ? 0 : armorStep(p, kind))

/** The next step this dragon can get, if any. */
export const nextArmor = (p: Profile, kind: string): number | undefined => {
  const n = armorStep(p, kind) + 1
  return n <= ARMOR_STEPS ? n : undefined
}

export const armorPrice = (step: number): number => ARMOR_PRICES[step - 1]

const isGrown = (p: Profile, kind: string) => p.dragons.some((d) => d.kind === kind && d.stage === 'grown')

/** Why the next step can't be bought, or `ok`. The market shows a kind line for each. */
export type ArmorCheck = 'ok' | 'not-grown' | 'all-done' | 'no-art' | 'too-few'

export function checkArmor(p: Profile, kind: string, hasArt: HasArmorArt): ArmorCheck {
  if (!isGrown(p, kind)) return 'not-grown'
  const n = nextArmor(p, kind)
  if (!n) return 'all-done'
  if (!hasArt(kind, n)) return 'no-art'
  return p.crystals >= armorPrice(n) ? 'ok' : 'too-few'
}

/** Buy the next armor step for a grown dragon; it puts it on at once. */
export function buyArmor(p: Profile, kind: string, hasArt: HasArmorArt): Profile {
  if (checkArmor(p, kind, hasArt) !== 'ok') return p
  const n = nextArmor(p, kind)!
  return { ...pay(p, armorPrice(n)), armor: { ...p.armor, [kind]: { step: n } } }
}

/** Put the armor on or take it off (a dragon without armor sleeps on the hoard again). */
export function wearArmor(p: Profile, kind: string, on: boolean): Profile {
  const a = p.armor?.[kind]
  if (!a) return p
  return { ...p, armor: { ...p.armor, [kind]: on ? { step: a.step } : { step: a.step, off: true } } }
}
