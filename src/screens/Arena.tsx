import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { block, hitOf, isBeaten, pickFor, stageOf, startFight, strike, type DamageStage, type Fight, type Hit } from '../engine/arena.ts'
import { speak } from '../engine/audio.ts'
import { useGame } from '../engine/game.tsx'
import { eggKind, ROUND_BONUS, STEP_COST } from '../engine/rewards.ts'
import { roundCrystals, roundFirstTries, type Result, type Round } from '../engine/round.ts'
import { play, type Sfx } from '../engine/sfx.ts'
import type { Dragon } from '../engine/types.ts'
import { MONSTERS, type Monster } from '../content/monsters.ts'
import { MONSTER_LINES, T } from '../strings.ts'
import { Coin, DragonPic, EggPic, FlyPic, Gem, GemPic, Trophy } from '../ui/art.tsx'
import { Speak } from '../ui/Speak.tsx'
import { Sprite } from '../ui/Sprite.tsx'
import { RoundPlayer, type BarProps } from './Exercise.tsx'
import { Reward } from './Reward.tsx'
import { isPerfect, rewardGoal } from './Session.tsx'

// The Arena (Parts 18, 19): the child's dragon against a sea monster. A normal round underneath
// (same crystals, hints and boxes); the fight is looks only. Every finished item is a hit, a
// first try a critical hit; a wrong try is a block, and the monster gloats with a laugh. The
// monster has one ink drop per item, so it always flees on the last one. Its damage shows in two
// stages (wounded, nearly beaten), each reached with a big blow-up; the last hit is a finale.
// The child's side has no health and nothing can be lost. Before the first hatch (Fangzahn is
// open from the start) the child's egg fights: it glows and fires light.
//   intro (face-off) → round (fight strip, a moment after every answer) → flee → summary.
// Every hit fires the next of four attacks (fire, lightning, crystal lances, a star storm); a
// streak of first tries fires a volley of two, then three.

/** The dragon that fights: the newest grown one, else the newest. Only grown dragons have flying and attack art. */
export const fighterOf = (dragons: Dragon[]) => [...dragons].reverse().find((d) => d.stage === 'grown') ?? dragons.at(-1)

/** Who fights for the child: a dragon, or (before the first hatch) the egg being filled. */
type Champ = { dragon: Dragon } | { egg: string }

type Phase = 'intro' | 'fight' | 'won' | 'summary'

interface Props {
  monster?: string
  onExit: () => void
  start?: Phase
  /** Previews: who fights (a dragon, or an egg by kind). */
  demo?: Dragon | { egg: string }
}

export function Arena({ monster: id = 'krake', onExit, start = 'intro', demo }: Props) {
  const { data, finishItem, finishArena, loseCrystals } = useGame()
  const p = data.profile
  const m = MONSTERS.find((x) => x.id === id) ?? MONSTERS[0]
  const lines = MONSTER_LINES[m.id]
  const dragon = fighterOf(p.dragons)
  const champ: Champ | undefined = demo ? ('egg' in demo ? demo : { dragon: demo }) : dragon ? { dragon } : m.fromStart ? { egg: eggKind(p) } : undefined
  const [phase, setPhase] = useState<Phase>(start)
  const [n, setN] = useState(0)
  const [items, setItems] = useState(() => pickFor(m, data.items, data.progress, Date.now()))
  const [done, setDone] = useState<Round | null>(null)
  const [fight, setFight] = useState<Fight>(() => startFight(items.length))
  // One moment at a time; its key restarts the animation.
  const [moment, setMoment] = useState<{ hit: Hit; n: number; last: boolean; broke?: DamageStage; streak: number }>()
  const [streak, setStreak] = useState(0)
  // Hits so far this fight: picks the next attack.
  const shots = useRef(0)
  const [gloat, setGloat] = useState(0)
  const [blockN, setBlockN] = useState(0)
  const firstWin = useRef(!p.trophies?.includes(m.id))

  // An old bookmark before the first hatch: nothing to fight with yet.
  useEffect(() => {
    if (!champ) onExit()
  }, [])
  if (!champ) return null

  if (phase === 'intro') return <Intro m={m} champ={champ} onGo={() => setPhase('fight')} onExit={onExit} />

  if (phase === 'won') return <Won m={m} champ={champ} onNext={() => setPhase('summary')} />

  if (phase === 'summary' && done) {
    return (
      <Reward
        score={roundFirstTries(done)}
        total={done.items.length}
        crystals={roundCrystals(done)}
        bonus={done.results.length ? ROUND_BONUS : 0}
        lost={done.lost}
        goal={rewardGoal(p)}
        filled={p.goalCrystals}
        of={STEP_COST}
        ready={!!(p.pendingHatch || p.pendingGrowth)}
        perfect={isPerfect(done)}
        trophy={{ name: m.name, line: firstWin.current ? lines.trophyNew : lines.trophyAgain }}
        onHome={onExit}
        onReady={onExit}
        onAgain={() => {
          const next = pickFor(m, data.items, data.progress, Date.now())
          firstWin.current = false
          setItems(next)
          setFight(startFight(next.length))
          setMoment(undefined)
          setGloat(0)
          setStreak(0)
          shots.current = 0
          setN(n + 1)
          setDone(null)
          setPhase('intro')
        }}
      />
    )
  }

  const onItemDone = (r: Result) => {
    finishItem(r)
    const f = strike(fight, r)
    const broke = stageOf(f) > stageOf(fight) && !isBeaten(f) ? stageOf(f) : undefined
    setFight(f)
    setGloat(0)
    const hit = hitOf(r)
    const s = hit === 'crit' ? streak + 1 : 0
    setStreak(s)
    setMoment({ hit, n: ++shots.current, last: isBeaten(f), broke, streak: s })
  }

  return (
    <>
      <RoundPlayer
        key={n}
        items={items}
        onItemDone={onItemDone}
        onLoss={loseCrystals}
        onWrong={() => {
          setFight((f) => block(f))
          setBlockN((b) => b + 1)
          setGloat((g) => g + 1)
        }}
        onRoundDone={(r) => {
          setDone(r)
          if (!r.results.length) return onExit()
          finishArena(r.results.length === r.items.length ? m.id : undefined)
          setPhase(r.results.length === r.items.length ? 'won' : 'summary')
        }}
        onExit={onExit}
        bar={(b) => <FightBar {...b} m={m} champ={champ} fight={fight} blockN={blockN} />}
      />
      {moment && <Moment key={moment.n} m={m} champ={champ} hit={moment.hit} n={moment.n} streak={moment.streak} last={moment.last} broke={moment.broke} onEnd={() => setMoment(undefined)} />}
      {gloat > 0 && !moment && <Gloat key={gloat} m={m} stage={stageOf(fight)} n={gloat} onEnd={() => setGloat(0)} />}
    </>
  )
}

/** The monster's sheet for its state: hurt from the first damage stage on. */
const idleOf = (m: Monster, stage: DamageStage) => (stage > 0 ? `${m.id}-hurt` : `${m.id}-idle`)

/** Roar pitch: a smaller dragon roars higher. */
const roarRate = (champ: Champ) => ('egg' in champ ? 1.3 : champ.dragon.stage === 'grown' ? 1 : champ.dragon.stage === 'young' ? 1.12 : 1.3)

/* ---------- The child's side, in the right picture for the scene ---------- */

function Fighter({ champ, mode, class: cls }: { champ: Champ; mode: 'fly' | 'attack' | 'stand'; class?: string }) {
  if ('egg' in champ) return <EggPic kind={champ.egg} class={['fighter-egg', mode === 'attack' && 'fighter-egg-fire', cls].filter(Boolean).join(' ')} />
  const dragon = champ.dragon
  if (dragon.stage === 'grown') {
    if (mode === 'attack') return <Sprite name={`attack-${dragon.kind}`} class={cls} fallback={`fly/${dragon.kind}`} />
    return <FlyPic kind={dragon.kind} class={cls} />
  }
  // A baby or young dragon has no flying art yet: it fights standing, with a CSS lunge.
  return <DragonPic kind={dragon.kind} stage={dragon.stage} pose={mode === 'attack' ? 'happy' : 'idle'} class={cls ? `${cls} fighter-stand` : 'fighter-stand'} />
}

/**
 * The monster is alive: it swims on top of its idle clip (drift, bob, tilt; the Tintenkrake
 * breathes and sways), slower and lower once hurt. Its damage rides along.
 */
const Swim = ({ m, children }: { m: Monster; children: ComponentChildren }) => (
  <span class="monster-swim" data-monster={m.id}>
    {children}
  </span>
)

/** Damage the monster shows on top of its sprite: smoke, cracks of light, embers. */
function Damage({ stage }: { stage: DamageStage }) {
  if (!stage) return null
  return (
    <span class="monster-damage" data-stage={stage} aria-hidden="true">
      <span class="smoke" />
      <span class="smoke" />
      {stage > 1 && <span class="smoke" />}
      <svg class="scorch" viewBox="0 0 100 60" preserveAspectRatio="none">
        <path d="M30 18l8 9-6 6 9 8" />
        {stage > 1 && <path d="M62 30l-7 7 8 5-5 9" />}
      </svg>
      {stage > 1 && Array.from({ length: 5 }, (_, i) => <span class="ember" style={{ '--i': i }} />)}
    </span>
  )
}

/* ---------- Intro: the face-off ---------- */

function Intro({ m, champ, onGo, onExit }: { m: Monster; champ: Champ; onGo: () => void; onExit: () => void }) {
  const lines = MONSTER_LINES[m.id]
  const say = 'egg' in champ ? [lines.rises, lines.story, T.eggFights] : [lines.rises, lines.story]
  useEffect(() => {
    play('rise')
    const t = window.setTimeout(() => speak(say), 1500)
    return () => clearTimeout(t)
  }, [])
  return (
    <div class="arena-scene grotto" data-scene="intro" data-monster={m.id}>
      <div class="arena-ink" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div class="arena-stage" aria-hidden="true">
        <div class="arena-dragon" data-egg={'egg' in champ ? '' : undefined}>
          <Fighter champ={champ} mode="fly" />
        </div>
        <div class="arena-monster">
          <Swim m={m}>
            <Sprite name={`${m.id}-idle`} loop fallback={`boss/${m.id}`} />
          </Swim>
        </div>
      </div>
      <div class="arena-words">
        <h1>
          {lines.rises}
          <Speak text={say} />
        </h1>
        <p>{lines.story}</p>
        {'egg' in champ && <p class="arena-egg-line">{T.eggFights}</p>}
      </div>
      <div class="arena-act">
        <button type="button" class="btn-gold" onClick={onGo}>
          {T.arenaGo}
        </button>
        <button type="button" class="reward-home" onClick={onExit}>
          {T.toGrotto}
        </button>
      </div>
    </div>
  )
}

/* ---------- The fight strip over the task ---------- */

function FightBar({ track, landed, total, m, champ, fight, blockN }: BarProps & { m: Monster; champ: Champ; fight: Fight; blockN: number }) {
  const left = total - landed
  const stage = stageOf(fight)
  return (
    <div class="fight-bar" data-monster={m.id}>
      <span class="fight-dragon" aria-hidden="true">
        <Fighter champ={champ} mode="fly" />
      </span>
      {/* The monster's ink drops; each won gem lands in a slot and knocks one out. */}
      <div class="fight-track" ref={track} role="img" aria-label={T.monsterLeft(left)}>
        {Array.from({ length: total }, (_, i) => (i < landed ? <Gem class={i === landed - 1 ? 'gem-landed' : undefined} /> : <InkDrop />))}
      </div>
      <span class="fight-monster" aria-hidden="true" data-stage={stage} data-block={fight.last === 'block' ? blockN : undefined}>
        <Swim m={m}>
          <Sprite key={idleOf(m, stage)} name={idleOf(m, stage)} loop fallback={`boss/${m.id}`} />
          <Damage stage={stage} />
        </Swim>
        <span class="fight-armor">
          {[0, 1, 2].map((i) => (
            <span data-broken={i < stage ? '' : undefined} />
          ))}
        </span>
        {fight.last === 'block' && (
          <span class="fight-shield" key={blockN}>
            <svg viewBox="0 0 60 60">
              <path d="M30 4c10 6 18 6 24 6 0 22-8 38-24 46C14 48 6 32 6 10c6 0 14 0 24-6z" />
            </svg>
            <b>{T.blocked}</b>
          </span>
        )}
      </span>
    </div>
  )
}

/** One drop of the monster's ink: what is left to beat. */
const InkDrop = () => (
  <svg class="ink-drop" viewBox="0 0 24 30" aria-hidden="true">
    <path d="M12 2C8 10 3 15 3 20a9 9 0 0 0 18 0c0-5-5-10-9-18z" />
    <path class="ink-drop-shine" d="M8.5 19a3.5 3.5 0 0 0 2.5 4" />
  </svg>
)

/* ---------- The attack moment after a right answer ---------- */

const BURST = Array.from({ length: 10 }, (_, i) => i)
const COINS = Array.from({ length: 7 }, (_, i) => i)
const SHARDS = Array.from({ length: 9 }, (_, i) => i)
const STARS = Array.from({ length: 6 }, (_, i) => i)
/** The finale's chain of blasts on the monster: offsets in % of the moment and delays. */
const CHAIN = [
  { x: 0, y: 0, d: 0 },
  { x: -9, y: -14, d: 260 },
  { x: 7, y: 12, d: 520 },
  { x: 12, y: -8, d: 800 },
  { x: -5, y: 6, d: 1080 },
]

/** The four attacks, in turn: one per hit. */
const FX = ['fire', 'bolt', 'crystal', 'star'] as const
type Fx = (typeof FX)[number]

/** One shot of the attack, flying (or, for lightning, striking) from the fighter to the monster. */
function Shot({ fx, i }: { fx: Fx; i: number }) {
  const style = { '--v': i }
  if (fx === 'bolt')
    return (
      <svg class="moment-shot" data-fx="bolt" viewBox="0 0 120 60" preserveAspectRatio="none" style={style}>
        <polyline class="bolt-edge" points="2,30 20,17 31,35 50,14 62,38 80,19 98,32" />
        <polyline class="bolt-core" points="2,30 20,17 31,35 50,14 62,38 80,19 98,32" />
      </svg>
    )
  if (fx === 'crystal')
    return (
      <svg class="moment-shot" data-fx="crystal" viewBox="0 0 120 60" style={style}>
        <path class="shot-body" d="M30 30l14-8h52l14 8-14 8H44z" />
        <path class="shot-glint" d="M48 26h44" />
        <path class="shot-tail" d="M6 30h18" />
      </svg>
    )
  if (fx === 'star')
    return (
      <svg class="moment-shot" data-fx="star" viewBox="0 0 120 60" style={style}>
        <path class="shot-tail" d="M8 30h52M24 20h28M24 40h28" />
        <g class="shot-spin">
          <path class="shot-body" d="M90 10l5.6 12.3 13.4 1.5-10 9.1 2.8 13.2L90 39.4 78.2 46.1l2.8-13.2-10-9.1 13.4-1.5z" />
        </g>
      </svg>
    )
  return (
    <svg class="moment-shot" data-fx="fire" viewBox="0 0 120 60" style={style}>
      <path class="shot-trail" d="M4 30c18-12 40-14 62-12l-6 7 22 5-22 5 6 7c-22 2-44 0-62-12z" />
      <circle class="shot-body" cx="88" cy="30" r="17" />
      <circle class="shot-core" cx="91" cy="29" r="8" />
    </svg>
  )
}

/** A burst of light rays, ink splats and armor shards on the monster. */
function Impact({ hit, big, fx, style }: { hit: Hit; big: boolean; fx: Fx; style?: Record<string, string | number> }) {
  return (
    <div class="moment-impact" style={style}>
      <span class="impact-flare" />
      <span class="impact-wave" />
      {BURST.map((i) => (
        <span class="impact-ray" style={{ '--a': `${i * 36}deg` }} />
      ))}
      {hit !== 'small' && BURST.slice(0, 6).map((i) => <span class="impact-splat" style={{ '--a': `${i * 60 + 20}deg` }} />)}
      {big &&
        SHARDS.map((i) => (
          <svg class="impact-shard" viewBox="0 0 20 20" style={{ '--a': `${i * 40 + 10}deg`, '--d': `${(i % 3) * 40}ms` }}>
            <path d="M2 10L9 2l9 5-4 11z" />
          </svg>
        ))}
      {fx === 'crystal' &&
        SHARDS.slice(0, 6).map((i) => (
          <svg class="impact-shard impact-crystal" viewBox="0 0 20 20" style={{ '--a': `${i * 60 + 35}deg`, '--d': `${(i % 2) * 50}ms` }}>
            <path d="M10 1l5 9-5 9-5-9z" />
          </svg>
        ))}
      {fx === 'star' &&
        STARS.map((i) => (
          <svg class="impact-shard impact-star" viewBox="0 0 20 20" style={{ '--a': `${i * 60 + 5}deg`, '--d': `${(i % 3) * 40}ms` }}>
            <path d="M10 1l2.6 5.8 6.4.7-4.8 4.3 1.4 6.2L10 14.8 4.4 18l1.4-6.2L1 7.5l6.4-.7z" />
          </svg>
        ))}
    </div>
  )
}

function Moment(props: { m: Monster; champ: Champ; hit: Hit; n: number; streak: number; last: boolean; broke?: DamageStage; onEnd: () => void }) {
  const { m, champ, hit, n, streak, last, broke, onEnd } = props
  const big = last || !!broke
  const fx = FX[(n - 1) % FX.length]
  // A streak of first tries fires more at once: two shots from the second in a row, three from the third.
  const volley = Math.min(3, Math.max(1, streak))
  useEffect(() => {
    if (hit === 'crit' || big) play('roar', roarRate(champ))
    const ts = [
      ...Array.from({ length: volley }, (_, i) => window.setTimeout(() => play('blast', 1 + i * 0.08), 380 + i * 120)),
      window.setTimeout(() => play(last ? 'mega' : big || hit === 'crit' ? 'boom' : 'blast', 1), last ? 640 : 660),
      ...(last ? [1000, 1360].map((t) => window.setTimeout(() => play('boom'), t)) : []),
      window.setTimeout(onEnd, last ? 2900 : big ? 2000 : 1650),
    ]
    return () => ts.forEach(clearTimeout)
  }, [])
  const stage: DamageStage = last ? 2 : (broke ?? 0)
  return (
    <div class="arena-moment" data-monster={m.id} data-hit={hit} data-fx={fx} data-volley={volley} data-last={last ? '' : undefined} data-break={broke ? '' : undefined} aria-hidden="true">
      <div class="moment-veil" />
      <div class="moment-dragon" data-egg={'egg' in champ ? '' : undefined}>
        <Fighter champ={champ} mode="attack" />
      </div>
      <div class="moment-monster">
        <Sprite name={`${m.id}-hit`} fallback={`boss/${m.id}`} />
        <Damage stage={stage} />
      </div>
      {Array.from({ length: volley }, (_, i) => (
        <Shot fx={fx} i={i} />
      ))}
      {fx === 'bolt' && <div class="moment-zap" />}
      {(last ? CHAIN : CHAIN.slice(0, 1)).map((c) => (
        <Impact hit={hit} big={big} fx={fx} style={{ translate: `${c.x}cqi ${c.y}cqh`, '--delay': `${c.d}ms` }} />
      ))}
      {hit === 'crit' && (
        <div class="moment-loot">
          {COINS.map((i) => (
            <span class="impact-coin" style={{ '--a': `${-160 + i * 22}deg`, '--d': `${i * 30}ms` }}>
              {i % 2 ? <GemPic /> : <Coin />}
            </span>
          ))}
        </div>
      )}
      {(big || hit === 'crit') && <b class="moment-crit">{last ? T.finale : broke ? T.stageBreak[broke - 1] : T.crit}</b>}
      {streak >= 2 && <b class="moment-combo">{T.streak(streak)}</b>}
      {big && <div class="moment-flash" />}
    </div>
  )
}

/* ---------- A wrong try: the monster gloats ---------- */

const LAUGHS: Sfx[] = ['laugh1', 'laugh2', 'laugh3']

/**
 * The monster rears up in the top half and laughs (its laugh clip and a villain laugh), eyes
 * flaring, while its shield clangs on the strip. Only the monster gloats; the task below stays
 * calm and keeps its kind hint. Never covers the keyboard and never blocks a tap.
 */
function Gloat({ m, stage, n, onEnd }: { m: Monster; stage: DamageStage; n: number; onEnd: () => void }) {
  useEffect(() => {
    play('clang')
    const laugh = window.setTimeout(() => play(LAUGHS[(n - 1) % LAUGHS.length], m.voice), 180)
    const end = window.setTimeout(onEnd, 1500)
    return () => {
      clearTimeout(laugh)
      clearTimeout(end)
    }
  }, [])
  return (
    <div class="arena-gloat" data-monster={m.id} aria-hidden="true">
      <div class="gloat-veil" />
      <div class="gloat-monster">
        <Sprite name={`${m.id}-laugh`} fallback={`boss/${m.id}`} />
        <Damage stage={stage} />
      </div>
      <span class="gloat-glow" />
      {[0, 1, 2, 3, 4].map((i) => (
        <span class="gloat-bubble" style={{ '--i': i }} />
      ))}
    </div>
  )
}

/* ---------- The monster flees ---------- */

const LOOT = Array.from({ length: 14 }, (_, i) => i)

function Won({ m, champ, onNext }: { m: Monster; champ: Champ; onNext: () => void }) {
  const lines = MONSTER_LINES[m.id]
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!gone) return
    play('land')
    const ts = [300, 520, 760].map((t, i) => window.setTimeout(() => play('gem', 1 + i * 0.12), t))
    return () => ts.forEach(clearTimeout)
  }, [gone])
  useEffect(() => {
    play('flee')
    const say = window.setTimeout(() => speak(lines.wonSay), 1200)
    const roar = window.setTimeout(() => play('roar', roarRate(champ)), 2000)
    return () => {
      clearTimeout(say)
      clearTimeout(roar)
    }
  }, [])
  return (
    <div class="arena-scene grotto" data-scene="won" data-monster={m.id}>
      <div class="arena-stage" aria-hidden="true">
        <div class="arena-dragon" data-cheer={gone ? '' : undefined} data-egg={'egg' in champ ? '' : undefined}>
          <Fighter champ={champ} mode="fly" />
        </div>
        <div class="arena-monster">
          {!gone && <Sprite name={`${m.id}-flee`} fallback={`boss/${m.id}`} onEnd={() => setGone(true)} />}
          <span class="flee-cloud">
            <span />
            <span />
            <span />
            <span />
          </span>
        </div>
        {/* What it leaves behind: its treasure bursts out and the trophy rises in its place. */}
        {gone && (
          <span class="won-prize">
            <span class="won-glow" />
            {LOOT.map((i) => (
              <span class="won-loot" style={{ '--h': `${7 + (i % 4) * 2.2}rem`, '--d': `${(i % 5) * 45}ms`, '--x': `${(i - 6.5) * 0.7 + ((i * 7) % 3) * 0.6 - 0.6}rem`, '--y': `${2.6 + ((i * 5) % 4) * 0.45 - Math.abs(i - 6.5) * 0.12}rem`, '--r': `${300 + ((i * 53) % 140)}deg` }}>
                {i % 3 ? <Coin /> : <GemPic />}
              </span>
            ))}
            <Trophy class="won-trophy" />
          </span>
        )}
      </div>
      <div class="arena-words">
        <h1>
          {lines.won}
          <Speak text={[lines.wonSay]} />
        </h1>
      </div>
      <div class="arena-act">
        <button type="button" class="btn-gold" onClick={onNext}>
          {T.next}
        </button>
      </div>
    </div>
  )
}
