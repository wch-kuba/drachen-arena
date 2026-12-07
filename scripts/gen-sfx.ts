// Generate the game's sound effects with ElevenLabs (build time only, on the parent's machine).
// The child's app never calls ElevenLabs; it plays the MP3s bundled from public/sfx/.
//
//   npm run sfx              make the effects that are missing
//   npm run sfx -- --force   make all of them again
//   npm run sfx -- right     make (again) only the named ones
//
// Needs ELEVENLABS_API_KEY in .env.local (never commit it) and ffmpeg.
// Style (plan/v1-06-rewards.md): soft for frequent sounds, cartoon for rare moments,
// never a harsh sound for a mistake. Cost: about 10 credits per second of sound.

import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const MODEL = 'eleven_text_to_sound_v3'
const OUT = 'public/sfx'

interface Effect {
  prompt: string
  seconds: number
  loop?: boolean
  /** Target loudness (LUFS). Frequent sounds sit low, ambience lower still. */
  lufs: number
}

const SOFT = 'Soft, gentle, warm, for a calm children’s game. Clean, no music, no voice.'
const TOON = 'Playful cartoon sound effect for a cozy children’s game. Friendly and cute, never loud or scary. No speech.'

export const EFFECTS: Record<string, Effect> = {
  // Frequent: soft.
  right: { prompt: `A single soft glassy chime, like a small crystal gently tapped, bright and short. ${SOFT}`, seconds: 1, lufs: -22 },
  gem: { prompt: `A small gem softly landing on a pile of gold coins, a light clink. ${SOFT}`, seconds: 0.6, lufs: -24 },
  // The key click is synthesized instead (scripts/gen-click.ts): it needs an instant attack.
  // Rare moments: cartoon.
  hint: { prompt: `A single round underwater bubble "blub", soft and funny. ${TOON}`, seconds: 0.8, lufs: -22 },
  round: { prompt: `A happy cascade of gold coins pouring onto a treasure pile, with a short rising slide whistle. ${TOON}`, seconds: 2.5, lufs: -20 },
  wobble: { prompt: `An egg wobbling and rocking on coins, small wooden knocks and a curious little rattle. ${TOON}`, seconds: 1.6, lufs: -22 },
  hatch: { prompt: `An eggshell cracking open, then a tiny baby dragon’s cute hiccup. ${TOON}`, seconds: 2.5, lufs: -20 },
  land: { prompt: `Entering a magical underwater cave: a short sparkling whoosh with soft bubbles. ${TOON}`, seconds: 1.5, lufs: -22 },
  // Tapping the dragon on Home. Not TOON: the dragons are cool heroes, never cute.
  wake: { prompt: 'A dragon waking up underwater: one short warm rumbling snort through the nose that blows out a burst of bubbles. Cool and friendly, not cute, not scary. No speech, no music.', seconds: 1.2, lufs: -22 },
  roar: { prompt: 'A proud young dragon gives a short triumphant roar underwater, warm and heroic, ending in a rush of bubbles. Exciting, never harsh or scary. No speech, no music.', seconds: 1.6, lufs: -21 },
  // The dragon flight (Part 6b): take-off.
  wings: { prompt: 'A big dragon takes off underwater: three powerful, heavy leathery wing beats getting faster, then a rushing whoosh as it shoots away, with a trail of bubbles. Heroic and exciting, never scary. No speech, no music.', seconds: 2.6, lufs: -20 },
  // The Arena (Part 18): the dragon's blast hits the monster, the beaten monster sinks away, the face-off.
  blast: { prompt: 'A young dragon shoots a powerful blast of glowing water and light underwater: a short punchy whoosh that ends in a big splashy impact with bubbles. Heroic and exciting, never harsh or scary. No speech, no music.', seconds: 1.2, lufs: -20 },
  flee: { prompt: 'A giant octopus monster gives up and sinks away into the deep sea: a deep wobbly gurgle, a puff of ink and a long sinking whoosh with bubbles fading out. Funny-defeated, not scary. No speech, no music.', seconds: 2.4, lufs: -21 },
  rise: { prompt: 'A giant sea monster rises out of the dark deep water: a deep rumbling swell, swirling water and bubbles, building tension then a short dramatic hit. Exciting adventure, not horror. No speech, no music.', seconds: 2.2, lufs: -21 },
  // Arena spectacle (Part 19). The monster's gloat on a miss is the one exception to "never a harsh
  // sound for a mistake" (user's ask, 2026-12-02): a cartoon villain laugh aimed at the dragon,
  // short, never mocking words. Three takes, played in turn, pitched per monster.
  laugh1: { prompt: 'A giant cartoon sea monster villain gives a short deep evil gloating laugh, "mwa-ha-ha-ha", booming and bubbly underwater. Theatrical cartoon villain, fun for kids, not horror. No words, no music.', seconds: 1.6, lufs: -21 },
  laugh2: { prompt: 'A huge cartoon sea monster chuckles with a low rumbling evil snicker, "hehehehe", through bubbles underwater, smug and theatrical. Cartoon villain for a kids adventure, not horror. No words, no music.', seconds: 1.4, lufs: -21 },
  laugh3: { prompt: 'A giant cartoon sea beast lets out a booming triumphant villain laugh, "ho-ho-ho-HAA", echoing in an underwater cave with bubbles. Theatrical, fun for kids, not horror. No words, no music.', seconds: 1.8, lufs: -21 },
  boom: { prompt: 'A big punchy underwater explosion: a deep thump, a burst of rushing water and fizzing bubbles, debris rattling. Exciting action-adventure for kids, impactful but not harsh. No speech, no music.', seconds: 1.6, lufs: -19 },
  mega: { prompt: 'An epic final chain of three huge underwater explosions getting bigger, then a deep rumbling shockwave and a long rush of bubbles settling. Triumphant action-movie finale for a kids adventure, powerful but not harsh. No speech, no music.', seconds: 3.2, lufs: -18 },
  clang: { prompt: 'A magic shield blocks a blast underwater: a short deep metallic clang with a shimmering echo and a puff of bubbles. Cartoon action for kids. No speech, no music.', seconds: 0.9, lufs: -22 },
  // Part 21: a wrong tap in a quiz costs crystals. Clear that something is lost, never harsh.
  lose: { prompt: `Two small glass crystals slip off a treasure pile and tumble away down rocks, a short falling run of light clinks ending in a soft "plop" into deep water. ${TOON}`, seconds: 1.2, lufs: -22 },
  // Quiet water under the background music (Home and reward only, off by default).
  grotto: { prompt: 'Calm underwater sea grotto ambience: soft distant water, gentle drips, faint bubbles. Seamless, no music.', seconds: 12, loop: true, lufs: -34 },
}

async function make(name: string, e: Effect, key: string) {
  const res = await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({
      text: e.prompt,
      model_id: MODEL,
      duration_seconds: e.seconds,
      prompt_influence: 0.5,
      ...(e.loop ? { loop: true } : {}),
    }),
  })
  if (!res.ok) throw new Error(`${name}: ${res.status} ${await res.text()}`)
  const raw = join(tmpdir(), `sfx-${name}-${process.pid}.mp3`)
  writeFileSync(raw, Buffer.from(await res.arrayBuffer()))
  // Mono, even loudness across effects, small files.
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-ac', '1', '-af', `loudnorm=I=${e.lufs}:TP=-3`, '-ar', '44100', '-b:a', '96k', join(OUT, `${name}.mp3`)])
  unlinkSync(raw)
  return res.headers.get('character-cost') ?? res.headers.get('x-character-count')
}

const key = process.env.ELEVENLABS_API_KEY
if (!key) throw new Error('ELEVENLABS_API_KEY missing (put it in .env.local)')
mkdirSync(OUT, { recursive: true })
const args = process.argv.slice(2)
const force = args.includes('--force')
const only = args.filter((a) => !a.startsWith('--'))
for (const [name, e] of Object.entries(EFFECTS)) {
  if (only.length && !only.includes(name)) continue
  if (!force && !only.length && existsSync(join(OUT, `${name}.mp3`))) continue
  const cost = await make(name, e, key)
  console.log(`${name}.mp3  ${e.seconds}s${cost ? `  ${cost} credits` : ''}`)
}
