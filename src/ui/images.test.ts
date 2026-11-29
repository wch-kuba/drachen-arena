// The art must be complete: every picture the app can ask for exists in the manifest.

import { describe, expect, it } from 'vitest'
import { DRAGONS } from '../content/dragons.ts'
import { SEED } from '../content/seed.ts'
import { LANDS } from '../lands.ts'
import { flapPic, hasPic } from './images.ts'
import { MONSTERS } from '../content/monsters.ts'
import { sheetOf } from './Sprite.tsx'

describe('art', () => {
  it('has every Arena monster with its three moves and every dragon attack (Part 18)', () => {
    const keys = MONSTERS.flatMap((m) => [`boss/${m.id}`])
    expect(keys.filter((k) => !hasPic(k))).toEqual([])
    const sheets = [...MONSTERS.flatMap((m) => ['idle', 'hit', 'flee'].map((x) => `${m.id}-${x}`)), ...DRAGONS.map((d) => `attack-${d.id}`)]
    // Full rows of frames, so the player lands on whole frames.
    expect(sheets.filter((k) => { const s = sheetOf(k); return !s || s.frames !== s.cols * s.rows })).toEqual([])
  })

  it('has every dragon at every stage and mood, with its egg and shell halves', () => {
    const missing = DRAGONS.flatMap((d) => [
      ...['hatchling', 'young', 'grown'].flatMap((s) => ['idle', 'happy', 'sleeping'].map((p) => `dragon/${d.id}-${s}-${p}`)),
      `egg/${d.id}`,
      `shell/${d.id}-top`,
      `shell/${d.id}-bottom`,
    ]).filter((k) => !hasPic(k))
    expect(missing).toEqual([])
  })

  it('has every dragon in flight and every piece of the flight grotto (Part 6b)', () => {
    const keys = [...DRAGONS.map((d) => `fly/${d.id}`), ...['stalactites', 'rocks', 'pillar', 'kelp', 'wreck', 'fish', 'jelly', 'ledge'].map((k) => `flight/${k}`)]
    expect(keys.filter((k) => !hasPic(k))).toEqual([])
    // Every dragon's wing beat: full rows of frames, so the steps land on whole frames.
    expect(DRAGONS.filter((d) => !flapPic(d.id)?.rows).map((d) => d.id)).toEqual([])
  })

  it('has a picture for every seed word with an image key, and every land', () => {
    const keys = [...new Set(SEED.flatMap((i) => (i.image ? [`word/${i.image}`] : [])))]
    expect(keys.filter((k) => !hasPic(k))).toEqual([])
    expect(LANDS.map((l) => `land/${l.id}`).filter((k) => !hasPic(k))).toEqual([])
  })

  it('has the painted world pieces: hoard sizes, gem, cave entrances, grotto walls', () => {
    const keys = [
      ...[1, 2, 3, 4].map((n) => `prop/hoard-${n}`),
      'prop/gem',
      ...LANDS.map((l) => `cave/${l.id}`),
      'backdrop/portrait',
      'backdrop/landscape',
    ]
    expect(keys.filter((k) => !hasPic(k))).toEqual([])
  })
})
