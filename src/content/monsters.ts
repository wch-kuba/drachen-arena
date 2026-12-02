// Arena monsters (Parts 18, 19): wild sea monsters the child's dragon fights. Never the child's own
// dragons. Our own texts, cool not cute. A beaten monster flees into the deep and becomes a trophy.

import type { ArenaType } from '../engine/types.ts'

export interface Monster {
  id: string
  name: string
  /** Its card on the Collection's trophy shelf. */
  card: { power: string; home: string }
  /** The task formats it casts. */
  formats: readonly ArenaType[]
  /** Open before the first hatch: the child's egg fights until a dragon has hatched. */
  fromStart: boolean
  /** Pitch of its gloating laugh (the laughs are shared). */
  voice: number
}

export const MONSTERS: Monster[] = [
  { id: 'krake', name: 'Tintenkrake', card: { power: 'Verdreht jedes Wort mit ihrer Tinte.', home: 'Tiefseegraben' }, formats: ['fehler', 'diktat', 'satz'], fromStart: false, voice: 1 },
  { id: 'fangzahn', name: 'Fangzahn', card: { power: 'Verschluckt jeden Buchstaben.', home: 'Dunkle Tiefe' }, formats: ['hoeren'], fromStart: true, voice: 0.84 },
]

export const monsterOf = (id: string) => MONSTERS.find((m) => m.id === id)
