// Arena monsters (Part 18): wild sea monsters the child's dragon fights. Never the child's own
// dragons. Our own texts, cool not cute. A beaten monster flees into the deep and becomes a trophy.

export interface Monster {
  id: string
  name: string
  /** Its card on the Collection's trophy shelf. */
  card: { power: string; home: string }
}

export const MONSTERS: Monster[] = [
  { id: 'krake', name: 'Tintenkrake', card: { power: 'Verdreht jedes Wort mit ihrer Tinte.', home: 'Tiefseegraben' } },
]

export const monsterOf = (id: string) => MONSTERS.find((m) => m.id === id)
