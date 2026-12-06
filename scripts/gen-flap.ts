// Wing-flap sprites for the Drachenflug (plan/v1-06b-delight.md › Generated video).
// Build time only, on the parent's machine: the child's app plays the bundled sprite sheets.
//
//   npm run flap -- gen [kind…]      make the missing clips (--redo to replace), ~$0.21 each
//   npm run flap -- build            clips → public/img/flap/<kind>.webp + src/content/flap-manifest.json
//   npm run flap -- dive             the shared take-off clip, landscape and portrait (~$0.28 each)
//                                    → public/video/dive-*.mp4 (--redo for new takes)
//   npm run flap -- arena gen [name…]   Arena clips (Parts 18, 19): each monster's idle, hit, flee, laugh, hurt,
//                                    and every dragon's attack lunge, ~$0.21 each
//   npm run flap -- arena build      → public/img/arena/<name>.webp + src/content/arena-manifest.json
//
// How: each dragon's picked flying picture (art-raw/fly, from `npm run images`) is put on a flat
// key color and sent to Gemini Omni Flash as the first AND the last frame of a 3 s clip, so the
// flapping ends where it starts. `build` cuts one wing beat out of the clip (the frame that
// looks most like the first one closes the loop), removes the key color and lays up to FRAMES
// frames out in rows of COLS.
//
// Needs GEMINI_API_KEY in .env.local (paid tier; never commit it), ffmpeg and ImageMagick.
// Clips stay in art-raw/video/ (gitignored). Model, prompt and date per sprite: flap-manifest.json
// is the bundled lookup, src/content/image-sources.json the license record (see ASSETS.md).

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DRAGONS } from '../src/content/dragons.ts'
import { FLY_FACES_LEFT } from '../src/content/picture-prompts.ts'

const ROOT = new URL('..', import.meta.url).pathname
const RAW = join(ROOT, 'art-raw')
const VIDEO = join(RAW, 'video')
const OUT = join(ROOT, 'public/img/flap')
const MANIFEST = join(ROOT, 'src/content/flap-manifest.json')
const SOURCES = join(ROOT, 'src/content/image-sources.json')

const MODEL = 'gemini-omni-1.2-flash'
const SECONDS = 3
const FPS = 24
/** Frames in a sprite (every frame of a one-second beat, so it plays as smoothly as the clip), in
 *  rows of COLS, and the width of one frame. 12 × 340 stays under the 4096 px texture limit of older iPads. */
const FRAMES = 24
const COLS = 12
const FRAME_W = 340

/** The key color must be far from every color of the dragon. */
const KEYS = { magenta: 'ff00ff', green: '00ff00', blue: '0000ff' } as const
const KEY_OF: Record<string, keyof typeof KEYS> = {
  echo: 'green', // violet body
  koralle: 'green', // red and coral pink
  muschel: 'green', // coral pink armor
  kristall: 'green', // lavender
  schatz: 'green', // ruby red
  lagune: 'blue', // lime green with pink gills
}
const keyOf = (kind: string) => KEY_OF[kind] ?? 'magenta'

const prompt = (key: string) =>
  `Animate this picture-book dragon flying in place, seen exactly from the side, facing right. If it has wings, they beat down and up in two strong, smooth flaps; if it has none, its body and fins wave like a swimming sea creature. The body rises and sinks slightly with each beat and the tail sways. The dragon stays the same size in the centre of the frame and never leaves it. The camera is locked: no zoom, no pan, no cuts. Keep the flat gouache illustration style with thick dark-teal outlines, the same colors and the same character in every frame; never add or remove wings, legs or heads. The background stays a perfectly flat, solid ${key} everywhere: no shadows, no glow, no particles, no bubbles, no gradients, no text. The video ends on exactly the same pose it starts with, so it loops. Silent.`

const clip = (kind: string) => join(VIDEO, `${kind}.mp4`)

async function gen(kind: string) {
  const src = join(RAW, 'fly', `${kind}-v1.png`)
  if (!existsSync(src)) throw new Error(`${kind}: no flying picture (npm run images -- gen fly ${kind})`)
  const key = keyOf(kind)
  const keyed = join(VIDEO, `${kind}-key.png`)
  execFileSync('magick', [src, ...(FLY_FACES_LEFT.includes(kind) ? ['-flop'] : []), '-trim', '+repage', '-resize', '860x520', '-background', `#${KEYS[key]}`, '-gravity', 'center', '-extent', '1280x720', '-alpha', 'remove', '-alpha', 'off', keyed])
  const frame = { type: 'image', data: readFileSync(keyed).toString('base64'), mime_type: 'image/png' }
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      model: MODEL,
      // The same picture as first and last frame: the flapping ends where it starts.
      input: [frame, frame, { type: 'text', text: prompt(`${key} (#${KEYS[key]})`) }],
      response_format: { type: 'video', duration: `${SECONDS}s`, aspect_ratio: '16:9', resolution: '720p' },
    }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`${kind}: ${res.status} ${JSON.stringify(body).slice(0, 400)}`)
  const video = findVideo(body)
  if (!video) throw new Error(`${kind}: no video in the answer`)
  writeFileSync(clip(kind), Buffer.from(video, 'base64'))
  const tokens = body.usage?.total_output_tokens
  console.log(`${kind}.mp4${tokens ? `  ~$${((tokens * 12) / 1e6).toFixed(2)}` : ''}`)
}

function findVideo(o: unknown): string | undefined {
  if (Array.isArray(o)) {
    for (const v of o) {
      const f = findVideo(v)
      if (f) return f
    }
  } else if (o && typeof o === 'object') {
    const r = o as Record<string, unknown>
    if (r.type === 'video' && typeof r.data === 'string') return r.data
    return findVideo(Object.values(r))
  }
}

/** One wing beat: frame 0 up to the later frame that looks most like it (0.7 to 2.2 s in). */
function loopEnd(file: string, min = 0.7, max = 2.2): number {
  const w = 96
  const h = 54
  const raw = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-vf', `fps=${FPS},scale=${w}:${h}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], { maxBuffer: 1 << 28 })
  const n = Math.floor(raw.length / (w * h))
  const diff = (i: number) => {
    let s = 0
    for (let p = 0; p < w * h; p++) s += Math.abs(raw[p] - raw[i * w * h + p])
    return s
  }
  let best = Math.round(FPS * min)
  for (let i = best; i < Math.min(n, Math.round(FPS * max)); i++) if (diff(i) < diff(best)) best = i
  return best
}

function build() {
  mkdirSync(OUT, { recursive: true })
  const manifest: Record<string, { src: string; w: number; h: number; cols: number; rows: number; ms: number }> = {}
  const sources = existsSync(SOURCES) ? JSON.parse(readFileSync(SOURCES, 'utf8')) : {}
  const tmp = join(VIDEO, 'tmp')
  for (const { id } of DRAGONS) {
    if (!existsSync(clip(id))) continue
    rmSync(tmp, { recursive: true, force: true })
    mkdirSync(tmp, { recursive: true })
    const end = loopEnd(clip(id))
    const key = KEYS[keyOf(id)]
    // The whole beat with the key color cut out, as PNGs.
    execFileSync('ffmpeg', ['-loglevel', 'error', '-i', clip(id), '-vf', `fps=${FPS},trim=end_frame=${end},colorkey=0x${key}:0.3:0.12,format=rgba`, join(tmp, 'a%03d.png')])
    // Full rows of them, evenly spread over the beat; the last one is the frame before it starts again.
    const count = Math.min(FRAMES, Math.floor(end / COLS) * COLS)
    const picked = Array.from({ length: count }, (_, i) => join(tmp, `a${String(1 + Math.floor((i * end) / count)).padStart(3, '0')}.png`))
    // One box around the dragon in all frames, so it does not jump inside the sprite.
    const boxes = picked.map((f) => execFileSync('magick', [f, '-alpha', 'extract', '-threshold', '20%', '-format', '%@', 'info:']).toString().match(/(\d+)x(\d+)\+(\d+)\+(\d+)/)!.slice(1).map(Number))
    const x0 = Math.max(0, Math.min(...boxes.map((b) => b[2])) - 6)
    const y0 = Math.max(0, Math.min(...boxes.map((b) => b[3])) - 6)
    const x1 = Math.min(1280, Math.max(...boxes.map((b) => b[2] + b[0])) + 6)
    const y1 = Math.min(720, Math.max(...boxes.map((b) => b[3] + b[1])) + 6)
    const cut = picked.map((f, i) => {
      const o = join(tmp, `c${i}.png`)
      execFileSync('magick', [f, '-crop', `${x1 - x0}x${y1 - y0}+${x0}+${y0}`, '+repage', '-resize', `${FRAME_W}x`, o])
      return o
    })
    const strip = join(tmp, 'strip.png')
    const rows = count / COLS
    execFileSync('magick', [...Array.from({ length: rows }, (_, r) => ['(', ...cut.slice(r * COLS, (r + 1) * COLS), '+append', ')']).flat(), '-append', strip])
    const out = join(OUT, `${id}.webp`)
    execFileSync('cwebp', ['-quiet', '-m', '6', '-q', '72', '-alpha_q', '80', strip, '-o', out])
    const [w, h] = execFileSync('magick', ['identify', '-format', '%w %h', cut[0]]).toString().split(' ').map(Number)
    manifest[id] = { src: `img/flap/${id}.webp`, w, h, cols: COLS, rows, ms: Math.round((end / FPS) * 1000) }
    const rel = `img/flap/${id}.webp`
    sources[rel] = { model: MODEL, prompt: 'scripts/gen-flap.ts', made: sources[rel]?.made ?? new Date().toISOString().slice(0, 10) }
    console.log(`${id}: beat ${manifest[id].ms} ms, ${w}x${h} × ${count}`)
  }
  rmSync(tmp, { recursive: true, force: true })
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
  writeFileSync(SOURCES, JSON.stringify(Object.fromEntries(Object.entries(sources).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n')
  const kb = Number(execFileSync('du', ['-sk', OUT]).toString().split('\t')[0])
  console.log(`${Object.keys(manifest).length} sprites, public/img/flap ${(kb / 1024).toFixed(1)} MB`)
}

// ------------------------------------------------------------------------------------------------
// The take-off: one short first-person dive into the grotto, shared by all dragons (no dragon in
// frame), in both postures. It starts on the painted grotto wall the child knows from every screen.

const DIVE_SECONDS = 4
const DIVE_PROMPT =
  "First-person view of a dragon taking off inside this painted underwater sea grotto. The camera starts still, then surges forward and dives fast into a dark cave tunnel ahead, banking slightly, as stalactites and rock arches rush past on both sides and streams of small bubbles fly toward the viewer. Glowing turquoise crystals and warm gold light from below flash by. It ends rushing forward through the tunnel at full speed. Keep the picture-book gouache illustration style with thick dark-teal outlines and the same deep sea-teal and gold palette in every frame. No dragon, no animals, no characters, no hands, no text. Silent."

async function dive(posture: 'landscape' | 'portrait') {
  const picks = JSON.parse(readFileSync(join(RAW, 'picks.json'), 'utf8'))
  const src = join(RAW, 'backdrop', `${posture}-v${picks[`backdrop/${posture}`] ?? 1}.png`)
  const size = posture === 'landscape' ? '1280x720' : '720x1280'
  const first = join(VIDEO, `dive-${posture}-first.png`)
  execFileSync('magick', [src, '-resize', `${size}^`, '-gravity', 'center', '-extent', size, first])
  const raw = join(VIDEO, `dive-${posture}.mp4`)
  if (!existsSync(raw) || process.argv.includes('--redo')) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
      body: JSON.stringify({
        model: MODEL,
        input: [{ type: 'image', data: readFileSync(first).toString('base64'), mime_type: 'image/png' }, { type: 'text', text: DIVE_PROMPT }],
        response_format: { type: 'video', duration: `${DIVE_SECONDS}s`, aspect_ratio: posture === 'landscape' ? '16:9' : '9:16', resolution: '720p' },
      }),
    })
    const body = await res.json()
    const video = res.ok && findVideo(body)
    if (!video) throw new Error(`dive ${posture}: ${res.status} ${JSON.stringify(body).slice(0, 400)}`)
    writeFileSync(raw, Buffer.from(video, 'base64'))
  }
  // No sound track, small, and playable from its first bytes.
  const out = join(ROOT, 'public/video')
  mkdirSync(out, { recursive: true })
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-an', '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', join(out, `dive-${posture}.mp4`)])
  const kb = Number(execFileSync('du', ['-k', join(out, `dive-${posture}.mp4`)]).toString().split('\t')[0])
  console.log(`dive-${posture}.mp4  ${kb} KB`)
}

// ------------------------------------------------------------------------------------------------
// The Arena (Part 18): the monster's three moves and each dragon's attack, as sprite sheets the
// app plays with a small frame player (a loop for the monster's idle, once for the others).

interface ArenaClip {
  name: string
  /** The picked still the clip starts from (and ends on, when `back`). */
  src: string
  flop: boolean
  key: keyof typeof KEYS
  /** The prompt, given the key color's name. */
  prompt: (key: string) => string
  /** Ends on its first frame: a loop (idle) or a move that comes back (hit, attack). */
  back: boolean
  /** A loop is cut to one cycle, like the wing beat; the others keep the whole clip. */
  loop: boolean
  frames: number
  /** Seconds of the clip to keep (the flee's thinning ink picks up the key color at the very end). */
  cut?: number
  /** How long the whole sheet plays (a loop: one cycle at the clip's own speed). */
  ms?: number
  /** Clips of one character that the app swaps between share one crop box, so it never jumps
   *  or changes size between sheets (Oma Gischt). Others get a box of their own. */
  group?: string
}

const ARENA_DIR = join(ROOT, 'public/img/arena')
const ARENA_MANIFEST = join(ROOT, 'src/content/arena-manifest.json')
const ARENA_COLS = 8
const ARENA_W = 420
const STYLE_LOCK =
  'Keep the flat gouache illustration style with thick dark-teal outlines, the same colors and the same character in every frame; never add or remove limbs, wings or heads. The camera is locked: no zoom, no pan, no cuts.'
const flatBg = (key: string) => `The background stays a perfectly flat, solid ${key} everywhere: no shadows, no glow, no particles, no bubbles, no splashes, no gradients, no text. Silent.`

/** Arena monsters (Parts 18, 19): what each one is, for the clip prompts, and how it moves. */
const MONSTER_CLIPS: Record<string, { what: string; idle: string; hit: string; flee: string; laugh: string; hurt: string }> = {
  krake: {
    what: 'giant octopus sea monster',
    idle: 'It floats in place, menacing: its tentacles curl and uncurl slowly in waves, its head rises and sinks a little, its eyes narrow.',
    hit: 'It is struck hard from the left: it jolts back to the right, squeezes its eyes shut in surprise, its tentacles fly up and wobble, then it recovers and returns to exactly the pose it started with.',
    flee: 'It is beaten: it gives up with a dizzy look, puffs out a big dark cloud of ink, shrinks back and swims away fast, down and to the right, out of the frame, until only the flat background is left.',
    laugh: 'It gloats with a big evil laugh: it throws its head back, its whole body shakes with laughter, its tentacles slap and wiggle in triumph, then it settles back to exactly the pose it started with.',
    hurt: 'It is badly hurt but still fighting: it floats lower and sways unsteadily, its tentacles hang heavier and twitch, its eyes are half shut and angry, its head droops and rises again.',
  },
  fangzahn: {
    what: 'giant deep-sea anglerfish monster',
    idle: 'It floats in place, menacing: its huge jaw slowly opens and closes, its fins ripple, its tail sways, and the glowing lantern on its forehead swings gently.',
    hit: 'It is struck hard from the left: it jolts back to the right, its jaw snaps shut, its eyes squeeze shut, its lantern swings wildly, then it recovers and returns to exactly the pose it started with.',
    flee: 'It is beaten: it looks dizzy, its lantern flickers, it turns away and swims off fast, down and to the right, out of the frame, until only the flat background is left.',
    laugh: 'It gloats with a big evil laugh: its jaw opens wide, it tips its head back, its whole body shakes with laughter and its lantern bounces, then it settles back to exactly the pose it started with.',
    hurt: 'It is badly hurt but still fighting: it floats lower and sways unsteadily, its fins droop and twitch, its eyes are half shut and angry, its lantern hangs low and dim.',
  },
}

function arenaClips(): ArenaClip[] {
  const picks = JSON.parse(readFileSync(join(RAW, 'picks.json'), 'utf8'))
  const list: ArenaClip[] = []
  for (const [id, m] of Object.entries(MONSTER_CLIPS)) {
    const still = join(RAW, 'boss', `${id}-v${picks[`boss/${id}`] ?? 1}.png`)
    if (!existsSync(still)) continue
    const clip = (name: string, move: string, back: boolean, loop: boolean, frames: number, ms?: number, cut?: number): ArenaClip => ({
      name: `${id}-${name}`, src: still, flop: false, key: 'magenta', back, loop, frames, ms, cut,
      prompt: (k) => `Animate this ${m.what} from a picture book, seen from the side, facing left. ${move} ${STYLE_LOCK} ${flatBg(k)}`,
    })
    const stay = 'It stays the same size in the centre of the frame. The video ends on exactly the same pose it starts with, so it loops.'
    list.push(
      clip('idle', `${m.idle} ${stay}`, true, true, 24),
      clip('hit', m.hit, true, false, 16, 1100),
      clip('flee', m.flee, false, false, 16, 1500, 2.2),
      clip('laugh', m.laugh, true, false, 16, 1400),
      clip('hurt', `${m.hurt} ${stay}`, true, true, 24),
    )
  }
  for (const { id } of DRAGONS) {
    const fly = join(RAW, 'fly', `${id}-v1.png`)
    if (!existsSync(fly)) continue
    list.push({
      name: `attack-${id}`, src: fly, flop: FLY_FACES_LEFT.includes(id), key: keyOf(id), back: true, loop: false, frames: 16, ms: 1000,
      prompt: (k) => `Animate this picture-book sea dragon attacking, seen exactly from the side, facing right. It rears back, then lunges forward to the right with a powerful strike, mouth open in a roar, wings or fins spread wide, then pulls back and returns to exactly the pose it started with. It stays inside the frame. ${STYLE_LOCK} No fire, no breath, no beams, no effects. ${flatBg(k)}`,
    })
  }
  // Oma Gischt, who keeps the Drachenmarkt (Part 22). The same sheets as the Arena, from her stills
  // (art-raw/oma, `npm run images`). Blue key: her coral dress and shells are too close to magenta,
  // her kelp and boots too close to green.
  const omaStill = (key: string) => join(RAW, 'oma', `${key}-v${picks[`oma/${key}`] ?? 1}.png`)
  const lady = 'tiny, funny old sea lady from a picture book (wild white hair with kelp and a little hermit crab, huge round sea-glass spectacles, a fishing-net shawl with a small bell, a leather smith apron)'
  const back = 'then she returns to exactly the pose she started with.'
  const stay = 'She stays the same size in the centre of the frame. The video ends on exactly the same pose it starts with, so it loops.'
  const oma = (name: string, still: string, move: string, loop: boolean, frames: number, ms?: number): ArenaClip | undefined =>
    existsSync(omaStill(still))
      ? { name, src: omaStill(still), flop: false, key: 'blue', back: true, loop, frames, ms, group: 'oma', prompt: (k) => `Animate this ${lady}, seen from the front at a slight angle, facing right. ${move} Her face stays friendly and funny, never scary. ${STYLE_LOCK} ${flatBg(k)}` }
      : undefined
  list.push(
    ...[
      oma('oma-idle', 'oma', `She leans on her big hammer and chuckles to herself: she pushes her big spectacles up her nose with one finger, her wild hair and kelp sway softly, the little hermit crab peeks out of her hair and hides again, she rocks gently on her heels. Slow and calm. ${stay}`, true, 24),
      oma('oma-laugh', 'oma', `She bursts out cackling with laughter: she throws her head back, slaps her knee, her shoulders shake, the bell on her shawl swings, the hammer bounces; ${back}`, false, 16, 1600),
      oma('oma-forge', 'oma-forge', `She hammers the glowing armor piece on the anvil in a steady rhythm, two strong strikes, a few small gold sparks at each strike, the tip of her tongue sticking out in concentration. ${stay}`, true, 24),
      oma('oma-give', 'oma', `She leans forward to the right with a big gold-toothed grin, holds out one open hand as if handing over a treasure, gives a little bow; ${back}`, false, 16, 1500),
      oma('oma-notyet', 'oma', `She shakes her head kindly, wags one finger with a wink and counts on her fingers, as if saying "not yet, save a little more"; ${back}`, false, 16, 1800),
      // Silly moves for the shop front's rotation (the parent's ask, 2026-12-06).
      oma('oma-sneeze', 'oma', `The little hermit crab climbs out of her wild hair onto her long nose and pinches it; her eyes go cross-eyed behind the big spectacles, she wrinkles her nose and lets out a huge funny sneeze that makes her hair fly up, and the crab tumbles back into her hair; ${back}`, false, 16, 1800),
      oma('oma-juggle', 'oma', `She lets go of the hammer handle and clumsily juggles three big pearls just above her head; one pearl bonks her on the head, she blinks and grins sheepishly, catches the pearls and leans on her hammer again; ${back}`, false, 16, 2000),
      oma('oma-jig', 'oma', `She does a wobbly little jig in her big rubber boots, kicking one boot then the other, holding the hammer handle like a dance partner, the bell on her shawl jingling, her hair bouncing; she stays on the spot; ${back}`, false, 16, 2000),
      oma('oma-fish', 'oma', `She pulls a small wriggling fish out of her apron pocket, holds it up and looks at it, puzzled, through her big spectacles while it flaps its tail, then shrugs and stuffs it back into the pocket; ${back}`, false, 16, 2000),
    ].filter((c): c is ArenaClip => !!c),
  )
  return list
}

const arenaClip = (name: string) => join(VIDEO, 'arena', `${name}.mp4`)

async function genArena(c: ArenaClip) {
  mkdirSync(join(VIDEO, 'arena'), { recursive: true })
  const keyed = join(VIDEO, 'arena', `${c.name}-key.png`)
  // The flee needs room to leave; every other clip fills the middle like the wing beats.
  execFileSync('magick', [c.src, ...(c.flop ? ['-flop'] : []), '-trim', '+repage', '-resize', c.name.endsWith('flee') ? '640x400' : '860x520', '-background', `#${KEYS[c.key]}`, '-gravity', 'center', '-extent', '1280x720', '-alpha', 'remove', '-alpha', 'off', keyed])
  const frame = { type: 'image', data: readFileSync(keyed).toString('base64'), mime_type: 'image/png' }
  const text = c.prompt(`${c.key} (#${KEYS[c.key]})`)
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      model: MODEL,
      input: [frame, ...(c.back ? [frame] : []), { type: 'text', text }],
      response_format: { type: 'video', duration: `${SECONDS}s`, aspect_ratio: '16:9', resolution: '720p' },
    }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`${c.name}: ${res.status} ${JSON.stringify(body).slice(0, 400)}`)
  const video = findVideo(body)
  if (!video) throw new Error(`${c.name}: no video in the answer`)
  writeFileSync(arenaClip(c.name), Buffer.from(video, 'base64'))
  console.log(`${c.name}.mp4`)
}

function buildArena() {
  mkdirSync(ARENA_DIR, { recursive: true })
  const manifest: Record<string, { src: string; w: number; h: number; cols: number; rows: number; ms: number; frames: number }> = {}
  const sources = existsSync(SOURCES) ? JSON.parse(readFileSync(SOURCES, 'utf8')) : {}
  const tmp = join(VIDEO, 'tmp')
  /** The clip's frames with the key color cut out (in `dir`), and one box around the figure in all of them. */
  const framesOf = (c: ArenaClip, dir: string) => {
    const file = arenaClip(c.name)
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
    const end = c.loop ? loopEnd(file, 1.5, 2.95) : Math.round((c.cut ?? SECONDS) * FPS)
    execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-vf', `fps=${FPS},trim=end_frame=${end},colorkey=0x${KEYS[c.key]}:0.3:0.12,format=rgba`, join(dir, 'a%03d.png')])
    const have = Number(execFileSync('sh', ['-c', `ls ${dir} | wc -l`]).toString().trim())
    const count = Math.min(c.frames, Math.floor(have / ARENA_COLS) * ARENA_COLS)
    const picked = Array.from({ length: count }, (_, i) => join(dir, `a${String(1 + Math.floor((i * have) / count)).padStart(3, '0')}.png`))
    const boxes = picked.map((f) => execFileSync('magick', [f, '-alpha', 'extract', '-threshold', '20%', '-format', '%@', 'info:']).toString().match(/(\d+)x(\d+)\+(\d+)\+(\d+)/)?.slice(1).map(Number)).filter((b): b is number[] => !!b && b[0] > 4)
    const box = [Math.min(...boxes.map((b) => b[2])), Math.min(...boxes.map((b) => b[3])), Math.max(...boxes.map((b) => b[2] + b[0])), Math.max(...boxes.map((b) => b[3] + b[1]))]
    return { end, count, picked, box }
  }
  // A shared box per group: the union of its clips' boxes.
  const groupBox: Record<string, number[]> = {}
  for (const c of arenaClips()) {
    if (!c.group || !existsSync(arenaClip(c.name))) continue
    const b = framesOf(c, join(VIDEO, 'tmp-box')).box
    const g = groupBox[c.group]
    groupBox[c.group] = g ? [Math.min(g[0], b[0]), Math.min(g[1], b[1]), Math.max(g[2], b[2]), Math.max(g[3], b[3])] : b
  }
  rmSync(join(VIDEO, 'tmp-box'), { recursive: true, force: true })
  for (const c of arenaClips()) {
    if (!existsSync(arenaClip(c.name))) continue
    const { end, count, picked, box } = framesOf(c, tmp)
    // One box around the figure in all frames (or its group's), so it does not jump inside the sprite.
    const [bx0, by0, bx1, by1] = (c.group && groupBox[c.group]) || box
    const x0 = Math.max(0, bx0 - 6)
    const y0 = Math.max(0, by0 - 6)
    const x1 = Math.min(1280, bx1 + 6)
    const y1 = Math.min(720, by1 + 6)
    const cut = picked.map((f, i) => {
      const o = join(tmp, `c${i}.png`)
      execFileSync('magick', [f, '-crop', `${x1 - x0}x${y1 - y0}+${x0}+${y0}`, '+repage', '-resize', `${ARENA_W}x`, o])
      return o
    })
    const strip = join(tmp, 'strip.png')
    const rows = count / ARENA_COLS
    execFileSync('magick', [...Array.from({ length: rows }, (_, r) => ['(', ...cut.slice(r * ARENA_COLS, (r + 1) * ARENA_COLS), '+append', ')']).flat(), '-append', strip])
    const out = join(ARENA_DIR, `${c.name}.webp`)
    execFileSync('cwebp', ['-quiet', '-m', '6', '-q', '70', '-alpha_q', '75', strip, '-o', out])
    const [w, h] = execFileSync('magick', ['identify', '-format', '%w %h', cut[0]]).toString().split(' ').map(Number)
    const rel = `img/arena/${c.name}.webp`
    manifest[c.name] = { src: rel, w, h, cols: ARENA_COLS, rows, frames: count, ms: c.ms ?? Math.round((end / FPS) * 1000) }
    sources[rel] = { model: MODEL, prompt: 'scripts/gen-flap.ts', made: sources[rel]?.made ?? new Date().toISOString().slice(0, 10) }
    console.log(`${c.name}: ${w}x${h} × ${count}, ${manifest[c.name].ms} ms`)
  }
  rmSync(tmp, { recursive: true, force: true })
  writeFileSync(ARENA_MANIFEST, JSON.stringify(manifest, null, 2) + '\n')
  writeFileSync(SOURCES, JSON.stringify(Object.fromEntries(Object.entries(sources).sort(([a], [b]) => a.localeCompare(b))), null, 2) + '\n')
  const kb = Number(execFileSync('du', ['-sk', ARENA_DIR]).toString().split('\t')[0])
  console.log(`${Object.keys(manifest).length} sprites, public/img/arena ${(kb / 1024).toFixed(1)} MB`)
}

const [cmd, ...rest] = process.argv.slice(2)
if (cmd === 'gen') {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY missing (put it in .env.local)')
  mkdirSync(VIDEO, { recursive: true })
  const redo = rest.includes('--redo')
  const kinds = rest.filter((a) => !a.startsWith('--'))
  for (const { id } of DRAGONS) {
    if (kinds.length && !kinds.includes(id)) continue
    if (!redo && existsSync(clip(id))) continue
    try {
      await gen(id)
    } catch (e) {
      console.error((e as Error).message)
    }
  }
} else if (cmd === 'dive') {
  if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY missing (put it in .env.local)')
  mkdirSync(VIDEO, { recursive: true })
  for (const posture of ['landscape', 'portrait'] as const) await dive(posture)
} else if (cmd === 'arena') {
  const [sub, ...names] = rest
  if (sub === 'gen') {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY missing (put it in .env.local)')
    const redo = names.includes('--redo')
    const want = names.filter((a) => !a.startsWith('--'))
    const todo = arenaClips().filter((c) => (!want.length || want.includes(c.name)) && (redo || !existsSync(arenaClip(c.name))))
    // Three at a time: each clip takes a minute or two.
    for (let i = 0; i < todo.length; i += 3)
      await Promise.all(todo.slice(i, i + 3).map((c) => genArena(c).catch((e) => console.error((e as Error).message))))
  } else buildArena()
} else if (cmd === 'build') {
  build()
} else {
  console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(3, 5).join('\n'))
}
