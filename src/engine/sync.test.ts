import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { applySnapshot, mergeSnapshots, snapshot, type Snapshot } from './merge.ts'
import { _resetStore, emptyProfile, loadSyncMeta, SCHEMA, upgradeParts, type Data } from './storage.ts'
import { createSync, type SyncHost } from './sync.ts'
import type { Dragon, Profile, Progress } from './types.ts'

const dragon = (kind: string, stage: Dragon['stage'], hatchedAt: number, name = kind): Dragon => ({
  id: `d${hatchedAt}`,
  kind,
  name,
  hatchedAt,
  stage,
})
const seen = (lastSeen: number, box: Progress['box'] = 2): Progress => ({ box, lastSeen, correct: 1, wrong: 0 })
const data = (profile: Partial<Profile> = {}, progress: Record<string, Progress> = {}): Data => ({
  items: [],
  progress,
  profile: { ...emptyProfile(), childName: 'Leo', ...profile },
})
const snap = (profile: Partial<Profile> = {}, progress: Record<string, Progress> = {}) => snapshot(data(profile, progress), SCHEMA)

describe('snapshot', () => {
  it('leaves the device settings at home and puts them back', () => {
    const d = data({ sound: false, ambient: true, crystals: 5 })
    const s = snapshot(d, SCHEMA)
    expect(s.profile).not.toHaveProperty('sound')
    expect(s.profile).not.toHaveProperty('ambient')
    const back = applySnapshot(data({ sound: false, ambient: true }), snap({ crystals: 9 }))
    expect(back.profile).toMatchObject({ sound: false, ambient: true, crystals: 9 })
  })
})

describe('mergeSnapshots', () => {
  it('lets the copy with more crystals lead and loses nothing the other earned', () => {
    const local = snap(
      { crystals: 120, goalCrystals: 20, rounds: 4, dragons: [dragon('a', 'hatchling', 1, 'Funki')], unlockedWorlds: ['mehrzahl', 'umlaut'], trophies: ['krake'] },
      { w1: seen(100), w2: seen(300, 4) },
    )
    const remote = snap(
      { crystals: 340, goalCrystals: 40, rounds: 11, dragons: [dragon('a', 'grown', 1, 'Funki'), dragon('b', 'hatchling', 5)], unlockedWorlds: ['mehrzahl', 'einzahl'], lastLand: 'einzahl' },
      { w1: seen(200, 3), w2: seen(250), w3: seen(50) },
    )
    const m = mergeSnapshots(local, remote)
    expect(m.profile).toMatchObject({ crystals: 340, goalCrystals: 40, rounds: 11, lastLand: 'einzahl', trophies: ['krake'] })
    expect(m.profile.dragons.map((d) => [d.kind, d.stage])).toEqual([['a', 'grown'], ['b', 'hatchling']])
    expect([...m.profile.unlockedWorlds].sort()).toEqual(['einzahl', 'mehrzahl', 'umlaut'])
    expect(m.progress).toEqual({ w1: seen(200, 3), w2: seen(300, 4), w3: seen(50) })
  })

  it('gives the same game whichever device merges', () => {
    const a = snap({ crystals: 50, rounds: 2, dragons: [dragon('a', 'young', 1)] }, { w1: seen(10) })
    const b = snap({ crystals: 80, rounds: 3, dragons: [dragon('b', 'hatchling', 2)] }, { w2: seen(20) })
    expect(mergeSnapshots(a, b)).toEqual(mergeSnapshots(b, a))
  })

  it('keeps a dragon only the smaller copy hatched, in hatch order, and drops its waiting egg', () => {
    const local = snap({ crystals: 200, pendingHatch: 'b', dragons: [dragon('a', 'grown', 1)] })
    const remote = snap({ crystals: 150, dragons: [dragon('a', 'young', 1), dragon('b', 'hatchling', 9, 'Blitz')] })
    const m = mergeSnapshots(local, remote)
    expect(m.profile.dragons.map((d) => d.name)).toEqual(['a', 'Blitz'])
    expect(m.profile.pendingHatch).toBeUndefined()
  })

  it('leads by crystals ever earned, so a purchase does not make its copy lose (Part 22)', () => {
    // Local bought armor (300 shown + 450 spent = 750 earned); remote just played on (600).
    const local = snap({ crystals: 300, spent: 450, rounds: 20, owned: ['fire'], armor: { a: { step: 2 } } })
    const remote = snap({ crystals: 600, rounds: 18, owned: ['clam-bed'], armor: { a: { step: 1 }, b: { step: 1 } } })
    const m = mergeSnapshots(local, remote)
    expect(m.profile).toMatchObject({ crystals: 300, spent: 450 })
    expect([...(m.profile.owned ?? [])].sort()).toEqual(['clam-bed', 'fire'])
    expect(m.profile.armor).toEqual({ a: { step: 2 }, b: { step: 1 } })
  })

  it('keeps the higher armor step and the leader\'s choice to wear it', () => {
    const local = snap({ crystals: 900, armor: { a: { step: 1, off: true } } })
    const remote = snap({ crystals: 100, armor: { a: { step: 3 } } })
    expect(mergeSnapshots(local, remote).profile.armor).toEqual({ a: { step: 3, off: true } })
    expect(mergeSnapshots(remote, local).profile.armor).toEqual({ a: { step: 3, off: true } })
  })

  it('lets a copy that paid for wrong taps lead over the older, richer one', () => {
    const before = snap({ crystals: 100, rounds: 5 })
    const after = snap({ crystals: 96, lost: 6, rounds: 5 })
    expect(mergeSnapshots(before, after).profile).toMatchObject({ crystals: 96, lost: 6 })
    expect(mergeSnapshots(after, before).profile).toMatchObject({ crystals: 96, lost: 6 })
  })

  it('takes the name of the game that leads (a login joins the existing game)', () => {
    expect(mergeSnapshots(snap({ childName: 'Tom', crystals: 3 }), snap({ childName: 'Leo', crystals: 500 })).profile.childName).toBe('Leo')
    expect(mergeSnapshots(snap({ childName: '' }), snap({ childName: 'Leo' })).profile.childName).toBe('Leo')
  })
})

describe('upgradeParts', () => {
  it('runs the normal migrations on a state an older app saved', async () => {
    const old = { childName: 'Leo', crystals: 130, eggCrystals: 30, rounds: 12, dragons: [], unlockedWorlds: ['mehrzahl'], sound: true, ambient: false }
    const up = await upgradeParts({ schema: 2, profile: old, progress: {}, items: [] })
    expect(up.schema).toBe(SCHEMA)
    expect(up.profile).toMatchObject({ crystals: 130, goalCrystals: 30 })
    expect(up.profile).not.toHaveProperty('eggCrystals')
  })
})

/** The backend's rules in a few lines (backend/app/Http/Controllers/SyncController.php). */
function fakeServer() {
  const players: { state: Snapshot | null; rev: number; login?: string; password?: string }[] = []
  const devices = new Map<string, { player: number; token: string }>()
  let n = 0
  const log: string[] = []
  const s = {
    players,
    log,
    down: false,
    forgetTokens: () => devices.forEach((d) => (d.token = 'gone')),
    fetch: (async (url: RequestInfo | URL, init?: RequestInit) => {
      if (s.down) throw new TypeError('offline')
      const path = new URL(String(url)).pathname
      const method = init?.method ?? 'GET'
      log.push(`${method} ${path}`)
      const body = init?.body ? JSON.parse(String(init.body)) : {}
      const reply = (status: number, json: unknown) => new Response(JSON.stringify(json), { status })
      const newToken = (id: string, player: number) => {
        const token = `t${++n}`
        devices.set(id, { player, token })
        return token
      }
      if (path === '/api/register') {
        const known = devices.get(body.deviceId)
        if (known) return reply(200, { token: newToken(body.deviceId, known.player), rev: players[known.player].rev, hasLogin: !!players[known.player].login })
        players.push({ state: body.state ?? null, rev: body.state ? 1 : 0 })
        return reply(201, { token: newToken(body.deviceId, players.length - 1), rev: body.state ? 1 : 0, hasLogin: false })
      }
      if (path === '/api/login') {
        const i = players.findIndex((p) => p.login && p.login === body.login && p.password === body.password)
        if (i < 0) return reply(401, { error: 'credentials' })
        return reply(200, { token: newToken(body.deviceId, i), rev: players[i].rev, hasLogin: true, state: players[i].state })
      }
      const auth = new Headers(init?.headers).get('Authorization')
      const device = [...devices.values()].find((d) => `Bearer ${d.token}` === auth)
      if (!device) return reply(401, { error: 'unauthenticated' })
      const p = players[device.player]
      if (method === 'GET') {
        const have = Number(new URL(String(url)).searchParams.get('rev'))
        return reply(200, { rev: p.rev, hasLogin: !!p.login, ...(have === p.rev ? {} : { state: p.state }) })
      }
      if (body.baseRev !== p.rev) return reply(409, { error: 'conflict', rev: p.rev, state: p.state })
      p.state = body.state
      p.rev++
      return reply(200, { rev: p.rev })
    }) as typeof fetch,
  }
  return s
}

/** One device: its own database, its game data in memory, a sync client. */
let dbs = 0
function device(server: ReturnType<typeof fakeServer>, start: Data) {
  const db = `sync-test-${dbs++}`
  let d = start
  const host: SyncHost = { get: () => d, apply: (next) => void (d = next) }
  const use = () => _resetStore(db)
  use()
  const sync = createSync({ api: 'https://api.test', host, fetch: server.fetch, delay: 0 })
  return {
    sync,
    get data() {
      return d
    },
    /** The game saved a new profile. */
    play(profile: Partial<Profile>, progress: Record<string, Progress> = {}) {
      d = { ...d, profile: { ...d.profile, ...profile }, progress: { ...d.progress, ...progress } }
      sync.changed()
    },
    async run() {
      use()
      await sync.run()
    },
    async meta() {
      use()
      return loadSyncMeta()
    },
  }
}

describe('sync', () => {
  let server: ReturnType<typeof fakeServer>
  beforeEach(() => {
    server = fakeServer()
  })

  it('does not register a device nobody has played on', async () => {
    const a = device(server, data({ childName: '' }))
    await a.run()
    expect(server.log).toEqual([])
  })

  it('registers a game that already has points, with all of them', async () => {
    const a = device(server, data({ crystals: 240, dragons: [dragon('a', 'young', 1, 'Funki')] }, { w1: seen(5) }))
    await a.run()
    expect(server.players).toHaveLength(1)
    expect(server.players[0].state).toMatchObject({ schema: SCHEMA, profile: { childName: 'Leo', crystals: 240 }, progress: { w1: seen(5) } })
    expect(await a.meta()).toMatchObject({ rev: 1, dirty: false, hasLogin: false })
    // Next start: one cheap check, nothing sent.
    await a.run()
    expect(server.log).toEqual(['POST /api/register', 'GET /api/state'])
  })

  it('saves changes and keeps them for later when the server is away', async () => {
    const a = device(server, data())
    await a.run()
    server.down = true
    a.play({ crystals: 13 })
    await a.run()
    expect(await a.meta()).toMatchObject({ rev: 1, dirty: true })
    server.down = false
    await a.run()
    expect(server.players[0].state?.profile.crystals).toBe(13)
    expect(await a.meta()).toMatchObject({ rev: 2, dirty: false })
  })

  it('logs a second device in: it gets the game, and what it plays shows on the first', async () => {
    const a = device(server, data({ crystals: 240, dragons: [dragon('a', 'young', 1, 'Funki')], sound: false }))
    await a.run()
    Object.assign(server.players[0], { login: 'leo', password: 'feuer123' })

    const b = device(server, data({ childName: '' }))
    expect(await b.sync.login('leo', 'falsch')).toBe('wrong')
    expect(await b.sync.login('leo', 'feuer123')).toBe('ok')
    await b.run()
    expect(b.data.profile).toMatchObject({ childName: 'Leo', crystals: 240, sound: true })
    expect(b.data.profile.dragons[0].name).toBe('Funki')
    expect(server.players).toHaveLength(1)

    b.play({ crystals: 273, rounds: 1 }, { w1: seen(9) })
    await b.run()
    await a.run()
    expect(a.data.profile).toMatchObject({ crystals: 273, rounds: 1, sound: false })
    expect(a.data.progress.w1).toEqual(seen(9))
    expect(await a.meta()).toMatchObject({ dirty: false, hasLogin: true })
  })

  it('merges when both devices played apart', async () => {
    const a = device(server, data({ crystals: 100 }))
    await a.run()
    Object.assign(server.players[0], { login: 'leo', password: 'pw' })
    const b = device(server, data({ childName: '' }))
    await b.sync.login('leo', 'pw')
    await b.run()

    a.play({ crystals: 130, trophies: ['krake'] }, { w1: seen(10) })
    b.play({ crystals: 160, rounds: 2 }, { w2: seen(20) })
    await b.run()
    await a.run() // 409 → merge → save
    await b.run()
    for (const d of [a, b]) {
      expect(d.data.profile).toMatchObject({ crystals: 160, rounds: 2, trophies: ['krake'] })
      expect(Object.keys(d.data.progress).sort()).toEqual(['w1', 'w2'])
    }
  })

  it('registers again with the same device id when the server forgot the token', async () => {
    const a = device(server, data({ crystals: 7 }))
    await a.run()
    server.forgetTokens()
    a.play({ crystals: 12 })
    await a.run() // 401
    await a.run() // register (known device) → save
    expect(server.players).toHaveLength(1)
    expect(server.players[0].state?.profile.crystals).toBe(12)
  })

  it('leaves a game saved by a newer app alone', async () => {
    const a = device(server, data({ crystals: 7 }))
    await a.run()
    server.players[0].state = { ...server.players[0].state!, schema: SCHEMA + 1, profile: { ...server.players[0].state!.profile, crystals: 999 } }
    server.players[0].rev++
    await a.run()
    a.play({ crystals: 10 })
    await a.run()
    expect(a.data.profile.crystals).toBe(10)
    expect(server.players[0].state?.profile.crystals).toBe(999)
  })
})
