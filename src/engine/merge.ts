// What leaves the device for sync (plan/v1-20-backend-sync.md), and how two copies of the
// game become one. Pure functions; sync.ts does the talking.

import { earned } from './market.ts'
import { STAGES } from './rewards.ts'
import type { Data } from './storage.ts'
import type { Dragon, Item, Profile, Progress } from './types.ts'

/** Sound and ambience are settings of one device and stay there. */
export type SyncedProfile = Omit<Profile, 'sound' | 'ambient'>

export interface Snapshot {
  /** Storage schema the snapshot was written with. */
  schema: number
  profile: SyncedProfile
  progress: Record<string, Progress>
  /** Words the parent added (v2). Seed items ship with the app and are not synced. */
  parentItems: Item[]
}

export function snapshot(d: Data, schema: number): Snapshot {
  const { sound: _sound, ambient: _ambient, ...profile } = d.profile
  return { schema, profile, progress: d.progress, parentItems: d.items.filter((i) => i.source === 'parent') }
}

/** Put a snapshot into the device's data, keeping the device's own settings and seed items. */
export function applySnapshot(d: Data, s: Snapshot): Data {
  const known = new Set(d.items.map((i) => i.id))
  return {
    items: [...d.items, ...s.parentItems.filter((i) => !known.has(i.id))],
    progress: s.progress,
    profile: { ...s.profile, sound: d.profile.sound, ambient: d.profile.ambient },
  }
}

const union = <T>(a: T[] = [], b: T[] = []): T[] => [...new Set([...a, ...b])]

function mergeDragons(win: Dragon[], lose: Dragon[]): Dragon[] {
  const other = new Map(lose.map((d) => [d.kind, d]))
  const kept = win.map((d) => {
    const o = other.get(d.kind)
    if (!o) return d
    const stage = STAGES[Math.max(STAGES.indexOf(d.stage), STAGES.indexOf(o.stage))]
    return { ...d, stage, word: d.word ?? o.word }
  })
  const kinds = new Set(win.map((d) => d.kind))
  // Hatch order decides which dragon is "the newest" (the one being fed).
  return [...kept, ...lose.filter((d) => !kinds.has(d.kind))].sort((a, b) => a.hatchedAt - b.hatchedAt)
}

/** Armor per dragon kind: the higher step wins; the leader decides whether it is worn. */
function mergeArmor(win: Profile['armor'], lose: Profile['armor']): Profile['armor'] {
  if (!win && !lose) return undefined
  const out: NonNullable<Profile['armor']> = { ...lose, ...win }
  for (const [kind, a] of Object.entries(lose ?? {})) {
    const w = win?.[kind]
    if (w && a.step > w.step) out[kind] = { ...w, step: a.step }
  }
  return out
}

/**
 * Two copies that changed apart (two devices played at once, or a device logs in to an
 * existing game). The copy that earned more crystals (then more rounds, then `local`) leads;
 * dragons, lands, trophies, Drachenmarkt purchases and word progress are joined, so nothing
 * either device earned or bought is lost. Crystals earned apart are not added up.
 * The leader is picked by crystals ever earned, not the crystals shown: buying lowers those.
 */
export function mergeSnapshots(local: Snapshot, remote: Snapshot): Snapshot {
  const a = local.profile
  const b = remote.profile
  const ea = earned(a as Profile)
  const eb = earned(b as Profile)
  const remoteLeads = eb !== ea ? eb > ea : b.rounds > a.rounds
  const [win, lose] = remoteLeads ? [b, a] : [a, b]

  const dragons = mergeDragons(win.dragons, lose.dragons)
  const has = (kind?: string) => !!kind && dragons.some((d) => d.kind === kind)
  const profile: SyncedProfile = {
    ...win,
    childName: win.childName || lose.childName,
    dragons,
    unlockedWorlds: union(win.unlockedWorlds, lose.unlockedWorlds),
    // An egg the other copy already hatched is no longer waiting.
    pendingHatch: has(win.pendingHatch) ? undefined : win.pendingHatch,
  }
  const trophies = union(win.trophies, lose.trophies)
  if (trophies.length) profile.trophies = trophies
  const owned = union(win.owned, lose.owned)
  if (owned.length) profile.owned = owned
  const armor = mergeArmor(win.armor, lose.armor)
  if (armor) profile.armor = armor

  const progress: Record<string, Progress> = { ...remote.progress }
  for (const [id, p] of Object.entries(local.progress)) {
    const r = progress[id]
    if (!r || p.lastSeen > r.lastSeen || (p.lastSeen === r.lastSeen && p.correct + p.wrong >= r.correct + r.wrong)) {
      progress[id] = p
    }
  }

  const ids = new Set(local.parentItems.map((i) => i.id))
  return {
    schema: Math.max(local.schema, remote.schema),
    profile,
    progress,
    parentItems: [...local.parentItems, ...remote.parentItems.filter((i) => !ids.has(i.id))],
  }
}
