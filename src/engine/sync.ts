// Background sync with our own server (plan/v1-20-backend-sync.md, backend/).
// The game never waits for this and never hears about a failure: every call here may fail
// (offline, server down) and is simply tried again on the next occasion.
//
//   no token yet   → register (device id, child's name, whole state) once the child has a name
//   changes here   → PUT with the rev we built on; 409 → merge with the server's copy, PUT again
//   nothing new    → GET; a newer rev replaces our copy (another device played)
//   login          → the device joins an existing player; both copies are merged

import { applySnapshot, mergeSnapshots, snapshot, type Snapshot, type SyncedProfile } from './merge.ts'
import { loadSyncMeta, saveSyncMeta, SCHEMA, upgradeParts, type Data, type SyncMeta } from './storage.ts'

export interface SyncHost {
  /** The game's current data. */
  get: () => Data
  /** Take over data that came from the server: show it and store it. */
  apply: (d: Data) => void | Promise<void>
}

export interface SyncStatus {
  /** The server knows this device. */
  registered: boolean
  /** The game has a login, so it can be opened on other devices. */
  hasLogin: boolean
}

/** `wrong`: login or password. `wait`: too many tries. `update`: this app is too old for the saved game. */
export type LoginResult = 'ok' | 'wrong' | 'wait' | 'offline' | 'update' | 'error'

export interface Sync {
  /** First sync, and again whenever the app comes to the front or the network returns. */
  start: () => void
  /** The game saved something worth syncing. */
  changed: () => void
  /** One full pass. Resolves when done, whatever happened. */
  run: () => Promise<void>
  login: (login: string, password: string) => Promise<LoginResult>
}

interface Options {
  /** Server origin, e.g. https://api.drachen.webchefs.software. */
  api: string
  host: SyncHost
  onStatus?: (s: SyncStatus) => void
  fetch?: typeof fetch
  /** Wait after a change before saving, so a round's quick saves travel together. */
  delay?: number
}

interface Reply {
  status: number
  ok: boolean
  body: { token?: string; rev?: number; hasLogin?: boolean; state?: Snapshot | null }
}

const TIMEOUT_MS = 15_000
const MAX_PASSES = 4

export function newDeviceId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const b = crypto.getRandomValues(new Uint8Array(16))
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
}

async function upgrade(s: Snapshot): Promise<Snapshot> {
  if (s.schema >= SCHEMA) return s
  const up = await upgradeParts({ schema: s.schema, profile: s.profile, progress: s.progress, items: s.parentItems })
  return { schema: up.schema, profile: up.profile as SyncedProfile, progress: up.progress, parentItems: up.items }
}

export function createSync({ api, host, onStatus, fetch: doFetch = fetch, delay = 1500 }: Options): Sync {
  let meta: SyncMeta | undefined
  /** Counts changes, to notice one that happens while a request is on its way. */
  let changes = 0
  /** The saved game is from a newer app version: hands off until this app is updated. */
  let tooOld = false
  let running: Promise<void> | undefined
  let again = false
  let timer: ReturnType<typeof setTimeout> | undefined

  const ready: Promise<SyncMeta> = (async () => {
    meta = (await loadSyncMeta()) ?? { deviceId: newDeviceId(), rev: 0, dirty: false, hasLogin: false }
    if (changes) meta.dirty = true
    await saveSyncMeta(meta)
    return meta
  })()

  const persist = async (m: SyncMeta) => {
    await saveSyncMeta(m)
    onStatus?.({ registered: !!m.token, hasLogin: m.hasLogin })
  }

  async function call(method: string, path: string, body?: unknown, token?: string): Promise<Reply | null> {
    const stop = new AbortController()
    const t = setTimeout(() => stop.abort(), TIMEOUT_MS)
    try {
      const res = await doFetch(api + path, {
        method,
        headers: {
          Accept: 'application/json',
          ...(body ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: stop.signal,
      })
      return { status: res.status, ok: res.ok, body: await res.json().catch(() => ({})) }
    } catch {
      return null
    } finally {
      clearTimeout(t)
    }
  }

  /**
   * Take the server's copy. With changes of our own (or at login) the two are merged and the
   * result still has to be saved; otherwise the server's copy is simply the newer game.
   */
  async function take(m: SyncMeta, remote: Snapshot, rev: number, merge: boolean): Promise<boolean> {
    if (remote.schema > SCHEMA) {
      tooOld = true
      return false
    }
    const upgraded = remote.schema < SCHEMA
    const theirs = await upgrade(remote)
    // From here to `apply` nothing awaits, so no save of the game can slip in between.
    const local = host.get()
    merge ||= m.dirty
    const next = merge ? mergeSnapshots(snapshot(local, SCHEMA), theirs) : theirs
    const applied = host.apply(applySnapshot(local, next))
    m.rev = rev
    m.dirty = merge || upgraded
    await applied
    await persist(m)
    return true
  }

  async function register(m: SyncMeta): Promise<boolean> {
    const d = host.get()
    // A device nobody has played on has nothing to register; it may log in instead.
    if (!d.profile.childName) return false
    const mark = changes
    const r = await call('POST', '/api/register', {
      deviceId: m.deviceId,
      childName: d.profile.childName,
      state: snapshot(d, SCHEMA),
    })
    if (!r?.ok || !r.body.token) return false
    m.token = r.body.token
    m.rev = r.body.rev ?? 0
    m.hasLogin = !!r.body.hasLogin
    // 201: the server now holds what we sent. 200: it knew this device; its copy may differ.
    m.dirty = r.status !== 201 || changes !== mark
    await persist(m)
    return true
  }

  async function pass(): Promise<void> {
    if (tooOld || (typeof navigator !== 'undefined' && navigator.onLine === false)) return
    const m = await ready
    if (!m.token) {
      if (!(await register(m))) return
      // Just registered with everything we have: done for now.
      if (!m.dirty) return
    }

    for (let i = 0; i < MAX_PASSES; i++) {
      const mark = changes
      const r = m.dirty
        ? await call('PUT', '/api/state', { baseRev: m.rev, state: snapshot(host.get(), SCHEMA) }, m.token)
        : await call('GET', `/api/state?rev=${m.rev}`, undefined, m.token)
      if (!r) return
      if (r.status === 401) {
        // The server forgot the token; the device id gets a new one on the next pass.
        m.token = undefined
        await persist(m)
        return
      }
      const rev = r.body.rev ?? m.rev
      if (r.status === 409 || (r.ok && r.body.state !== undefined)) {
        m.hasLogin = r.body.hasLogin ?? m.hasLogin
        if (!r.body.state) {
          // The server has no state yet: ours is the first.
          m.rev = rev
          m.dirty = true
        } else if (!(await take(m, r.body.state, rev, r.status === 409))) return
        if (!m.dirty) return
        continue
      }
      if (!r.ok) return
      // Saved, or nothing new on the server.
      m.rev = rev
      m.hasLogin = r.body.hasLogin ?? m.hasLogin
      if (r.status === 200 && m.dirty) m.dirty = changes !== mark
      await persist(m)
      if (!m.dirty) return
    }
  }

  function run(): Promise<void> {
    if (running) {
      again = true
      return running
    }
    running = pass()
      .catch((e) => console.warn('sync', e))
      .finally(() => {
        running = undefined
        if (again) {
          again = false
          void run()
        }
      })
    return running
  }

  return {
    run,
    start() {
      void run()
      addEventListener('online', () => void run())
      document.addEventListener('visibilitychange', () => {
        // Back in front: another device may have played. Going away: save what is left.
        if (document.visibilityState === 'visible' || meta?.dirty) void run()
      })
    },
    changed() {
      changes++
      if (meta && !meta.dirty) {
        meta.dirty = true
        void saveSyncMeta(meta)
      }
      clearTimeout(timer)
      timer = setTimeout(() => void run(), delay)
    },
    async login(login, password) {
      const m = await ready
      await running
      const r = await call('POST', '/api/login', { deviceId: m.deviceId, login, password })
      if (!r) return 'offline'
      if (r.status === 401) return 'wrong'
      if (r.status === 429) return 'wait'
      if (!r.ok || !r.body.token) return 'error'
      const state = r.body.state
      if (state && state.schema > SCHEMA) return 'update'
      m.token = r.body.token
      m.hasLogin = true
      m.rev = r.body.rev ?? 0
      // What was played on this device before the login is merged in, then saved.
      if (state) await take(m, state, m.rev, true)
      m.dirty = true
      await persist(m)
      void run()
      return 'ok'
    },
  }
}
