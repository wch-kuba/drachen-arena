// Core data model shared by every exercise (plan/v1-03-core-engine.md).

import type { Stage } from './rewards.ts'

/** The lands: one grotto chamber per exercise (see lands.ts). */
export type LandType = 'laute' | 'mehrzahl' | 'umlaut' | 'einzahl' | 'gross' | 'luecke' | 'kurzlang' | 'ie' | 'lesen'
/** Arena formats (Parts 18, 19): not lands, they open nothing. `hoeren` is Fangzahn's dictation:
 *  heard word + picture, typed on a free line with no letter cells. */
export type ArenaType = 'fehler' | 'diktat' | 'satz' | 'hoeren'
export type ExerciseType = LandType | ArenaType

/** The spelling pattern an Arena word trains (Part 18); picks its made mistake and its rule. */
export type SpellPattern = 'au' | 'ei' | 'eu' | 'ie' | 'i' | 'sz' | 'ss' | 'double' | 'ck' | 'tz' | 'nk' | 'ng' | 'chk' | 'ch' | 'ae'

/** Walbucht: the word kind, named after the answer (Part 16). */
export type WordKind = 'Nomen' | 'Verb' | 'Adjektiv'

/** One question. Seed items ship with the app; parent items are added in v2. */
export interface Item {
  id: string
  type: ExerciseType
  /** What the child sees, e.g. "der Hut", "M_tze", "ei". */
  prompt: string
  /** The expected answer, e.g. "Hüte", "ü", "Zwielaut". */
  answer: string
  /** Asset path or emoji. */
  image?: string
  /** Rule hint, e.g. "Aus u wird oft ü." Falls back to the type default. */
  hint?: string
  /** Strudel (einzahl): the singular's article, shown before the answer cells. */
  article?: 'der' | 'die' | 'das'
  /** Flaschenpost (lesen): the choices shown, the answer among them. A prompt with "_" is a
   *  sentence with a gap (pick the word); without, it is a sentence start (pick the ending). */
  options?: string[]
  /** Walbucht (gross): the word kind, shown and spoken after the answer. */
  kind?: WordKind
  /** Arena: the spelling pattern of the word. */
  pattern?: SpellPattern
  /** Kurz oder lang: index of the target vowel in `prompt`. Default: the first vowel. */
  at?: number
  /** E.g. ["umlaut-plural"]. */
  tags?: string[]
  source: 'seed' | 'parent'
  active: boolean
}

/** Leitner box: 1 = practice every round … 5 = mastered. */
export type Box = 1 | 2 | 3 | 4 | 5

export interface Progress {
  box: Box
  /** Epoch ms of the last answer, 0 = never seen. */
  lastSeen: number
  correct: number
  wrong: number
  /** Last wrong answer the child typed (for the parent's problem-word view). */
  lastWrong?: string
  /** Wrong tries by kind of mistake (Mehrzahl for now), for the parent's v2 stats. */
  mistakes?: Partial<Record<Mistake, number>>
}

/** Mehrzahl: vowel change missing (Hute), wrong ending (Hüten), or both (Hauten). */
export type Mistake = 'umlaut' | 'ending' | 'both'

/** Fixed spots in the hoard chamber on Home (Part 22); one item per spot. */
export type LairSpot = 'bed' | 'light' | 'wall' | 'floor'

export interface Dragon {
  id: string
  /** Dragon kind from `content/dragons.ts` (look and home land). */
  kind: string
  /** Typed by the child when the egg hatched. */
  name: string
  hatchedAt: number
  /** Grows one step per STEP_COST crystals fed while it is the newest dragon. Never shrinks. */
  stage: Stage
  /** Its favorite word (shown on its card): the first word the child got firmly right while
   *  feeding it. Display only, never part of a rule. */
  word?: string
}

export interface Profile {
  /** Set on first start (v1) or by the parent (v2). Never hard-coded. */
  childName: string
  /** The child's crystals, shown on Home: all earned, minus those taken for wrong taps in quizzes
   *  (Part 21) and what was spent in the Drachenmarkt (Part 22). Everything ever earned is
   *  `earned()` in market.ts and only ever goes up. */
  crystals: number
  /** All crystals ever taken for wrong taps (Part 21). */
  lost?: number
  /** Crystals spent in the Drachenmarkt (Part 22). */
  spent?: number
  /** Drachenmarkt things bought (Part 22): hoard-chamber items and powers, by id. */
  owned?: string[]
  /** Armor per dragon kind (Part 22): the highest step bought (1–4), and `off` while the child
   *  has taken it off. Only grown dragons wear armor. */
  armor?: Record<string, { step: number; off?: boolean }>
  /** The hoard chamber (Part 22): which owned item stands in each spot. */
  lair?: Partial<Record<LairSpot, string>>
  /** The power shown when the child taps the dragon (Part 22), one of the owned powers. */
  power?: string
  /** The Hort-Wächter (Part 22): the grown dragon kind the child picked to stand awake by the
   *  hoard on Home. Unset: the newest grown dragon. */
  guard?: string
  /** Crystals in the current goal: the egg, or the newest dragon's next growth step. */
  goalCrystals: number
  /** Finished rounds, all lands. */
  rounds: number
  /** Dragon kind of an egg that is ready but not named yet; survives an app restart. */
  pendingHatch?: string
  /** A dragon that just grew (and the land that opened), until the child has seen it grow. */
  pendingGrowth?: { id: string; land?: ExerciseType }
  /** Land of the last round, for the start button. */
  lastLand?: LandType
  dragons: Dragon[]
  unlockedWorlds: ExerciseType[]
  /** Sound effects on (the child's mute toggle on Home). */
  sound: boolean
  /** Monsters beaten in the Arena (Part 18), by id. Display only. */
  trophies?: string[]
  /** Grotto ambience on Home. Off by default. */
  ambient: boolean
}
