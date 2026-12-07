// App-wide game state: loads storage once, keeps it in memory, writes through on change.

import { createContext, type ComponentChildren } from 'preact'
import { useContext, useEffect, useRef, useState } from 'preact/hooks'
import { initVoice } from './audio.ts'
import { initSfx, setAmbient, setSound } from './sfx.ts'
import { record } from './leitner.ts'
import { addCrystals, beatMonster, endRound, FAVORITE_BOX, hatch, learnWord, seeGrowth, takeCrystals, takeStep } from './rewards.ts'
import { favoriteWord } from './words.ts'
import type { Result } from './round.ts'
import { load, requestPersist, saveAll, saveProfile, saveProgress, type Data } from './storage.ts'
import { createSync, type LoginResult, type Sync, type SyncStatus } from './sync.ts'
import type { Item, LandType, Profile } from './types.ts'

interface Game {
  data: Data
  /** Save one finished item: progress box and crystals, right away. */
  finishItem: (r: Result) => void
  /** A wrong tap in a quiz: take up to `n` crystals from the goal, right away. Returns what was taken. */
  loseCrystals: (n: number) => number
  /** Round bonus and round count; a full goal becomes a ready egg or a grown dragon. */
  finishRound: (land: LandType) => void
  /** Arena round done: the same round bonus and step as any round; a beaten monster becomes a trophy. */
  finishArena: (monster?: string) => void
  /** The child named the dragon in the ready egg. */
  hatchDragon: (name: string) => void
  /** The child has seen the dragon grow. */
  seeGrowth: () => void
  /** A goal filled outside a finished round (round left early): make the egg ready or grow the dragon. */
  takeStep: () => void
  setChildName: (name: string) => void
  /** A Drachenmarkt action (engine/market.ts), saved and synced like every profile change (Part 22). */
  market: (f: (p: Profile) => Profile) => void
  setSound: (on: boolean) => void
  setAmbient: (on: boolean) => void
  /** Sync with our server (Part 20). `undefined`: this build has no server. */
  account?: SyncStatus
  /** Join the game saved under this login; its crystals and dragons arrive here. No screen uses it yet (Part 20, phase B). */
  login: (login: string, password: string) => Promise<LoginResult>
}

/** The sync server, e.g. https://api.drachen.webchefs.software. Not set (tests, previews): no sync. */
const API: string | undefined = import.meta.env.VITE_API_URL || undefined

const Ctx = createContext<Game | null>(null)

export function GameProvider({ seed, children }: { seed: Item[]; children: ComponentChildren }) {
  const [data, setData] = useState<Data | null>(null)
  const [failed, setFailed] = useState(false)
  // Latest data for handlers, so two saves in a row never build on a stale copy.
  const latest = useRef<Data | null>(null)
  const sync = useRef<Sync | undefined>(undefined)
  const [account, setAccount] = useState<SyncStatus | undefined>(API ? { registered: false, hasLogin: false } : undefined)

  useEffect(() => {
    void requestPersist()
    void initVoice()
    initSfx()
    load(seed).then((d) => {
      latest.current = d
      setData(d)
      if (!API || sync.current) return
      sync.current = createSync({
        api: API,
        host: {
          get: () => latest.current!,
          // The game as another device left it: show it and store it.
          apply: (next) => {
            latest.current = next
            setData(next)
            return saveAll(next)
          },
        },
        onStatus: setAccount,
      })
      sync.current.start()
    }, (e) => {
      console.error(e)
      setFailed(true)
    })
  }, [seed])

  const sound = data?.profile.sound ?? true
  useEffect(() => setSound(sound), [sound])
  const ambient = data?.profile.ambient ?? false
  useEffect(() => setAmbient(ambient), [ambient])

  if (failed) throw new Error('Storage unavailable')
  if (!data) return null

  const finishItem = (r: Result) => {
    const d = latest.current!
    const progress = record(d.progress[r.id], r.firstTry, Date.now(), r.lastWrong, r.mistakes)
    // A word that just became firmly known is the fed dragon's favorite word (its card shows it).
    const item = progress.box === FAVORITE_BOX && r.firstTry ? d.items.find((i) => i.id === r.id) : undefined
    const word = item && favoriteWord(item)
    const profile = addCrystals(word ? learnWord(d.profile, word) : d.profile, r.crystals)
    latest.current = { ...d, progress: { ...d.progress, [r.id]: progress }, profile }
    setData(latest.current)
    void saveProgress(r.id, progress)
    void saveProfile(profile)
    sync.current?.changed()
  }

  /** `local`: a setting of this device only (sound), not worth a sync. */
  const changeProfile = (f: (p: Profile) => Profile, local = false) => {
    const d = latest.current!
    const profile = f(d.profile)
    latest.current = { ...d, profile }
    setData(latest.current)
    void saveProfile(profile)
    if (!local) sync.current?.changed()
  }

  const loseCrystals = (n: number) => {
    const { profile, taken } = takeCrystals(latest.current!.profile, n)
    if (taken) changeProfile(() => profile)
    return taken
  }

  const game: Game = {
    data,
    finishItem,
    loseCrystals,
    finishRound: (land) => changeProfile((p) => endRound(p, land)),
    finishArena: (monster) => changeProfile((p) => (monster ? beatMonster(endRound(p), monster) : endRound(p))),
    hatchDragon: (name) => changeProfile((p) => hatch(p, name, Date.now())),
    seeGrowth: () => changeProfile(seeGrowth),
    takeStep: () => changeProfile(takeStep),
    setChildName: (name) => changeProfile((p) => ({ ...p, childName: name.trim() })),
    market: (f) => changeProfile(f),
    setSound: (on) => changeProfile((p) => ({ ...p, sound: on }), true),
    setAmbient: (on) => changeProfile((p) => ({ ...p, ambient: on }), true),
    account,
    login: async (login, password) => (await sync.current?.login(login, password)) ?? 'offline',
  }

  return <Ctx.Provider value={game}>{children}</Ctx.Provider>
}

export function useGame(): Game {
  const g = useContext(Ctx)
  if (!g) throw new Error('useGame outside GameProvider')
  return g
}
