// The Drachenmarkt catalog (plan/v1-22-drachenmarkt.md). Fixed: no random stock, no limited
// offers, every price shown. Child-facing names live in strings.ts (T.market). Prices are a
// first proposal: a round brings about 30–40 crystals.

import type { LairSpot } from '../engine/types.ts'

/** Armor steps per grown dragon, in order; each replaces the last. Index 0 is step 1. */
export const ARMOR_PRICES = [150, 300, 500, 800] as const
export const ARMOR_STEPS = ARMOR_PRICES.length

/** Things for the hoard chamber: one picture each (`lair/<id>`), one item per spot. */
export interface LairItem {
  id: string
  spot: LairSpot
  price: number
}

export const LAIR: LairItem[] = [
  { id: 'clam-bed', spot: 'bed', price: 120 },
  { id: 'fur-slab', spot: 'bed', price: 80 },
  { id: 'velvet-cushion', spot: 'bed', price: 100 },
  { id: 'crystal-lantern', spot: 'light', price: 90 },
  { id: 'lava-stone', spot: 'light', price: 70 },
  { id: 'shields-swords', spot: 'wall', price: 110 },
  { id: 'coral-throne', spot: 'floor', price: 150 },
  { id: 'kraken-skull', spot: 'floor', price: 130 },
  { id: 'christmas-tree', spot: 'floor', price: 100 },
]

/** Dragon powers: drawn in code, no generated art. Looks only, never a rule. */
export interface Power {
  id: string
  price: number
}

export const POWERS: Power[] = [
  { id: 'bubbles', price: 150 },
  { id: 'fire', price: 200 },
  { id: 'ice', price: 200 },
  { id: 'lightning', price: 250 },
]
