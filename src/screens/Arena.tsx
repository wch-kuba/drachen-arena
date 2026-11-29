import { useEffect, useRef, useState } from 'preact/hooks'
import { block, hitOf, isBeaten, pickArena, startFight, strike, type Fight, type Hit } from '../engine/arena.ts'
import { speak } from '../engine/audio.ts'
import { useGame } from '../engine/game.tsx'
import { ROUND_BONUS, STEP_COST } from '../engine/rewards.ts'
import { roundCrystals, roundFirstTries, type Result, type Round } from '../engine/round.ts'
import { play } from '../engine/sfx.ts'
import type { Dragon } from '../engine/types.ts'
import { monsterOf } from '../content/monsters.ts'
import { T } from '../strings.ts'
import { Coin, DragonPic, FlyPic, Gem, GemPic } from '../ui/art.tsx'
import { Speak } from '../ui/Speak.tsx'
import { Sprite } from '../ui/Sprite.tsx'
import { RoundPlayer, type BarProps } from './Exercise.tsx'
import { Reward } from './Reward.tsx'
import { isPerfect, rewardGoal } from './Session.tsx'

// The Arena (Part 18): the child's dragon against the Tintenkrake. A normal round underneath
// (same crystals, hints and boxes); the fight is looks only. Every finished item is a hit, a
// first try a critical hit; a wrong try is a block. The monster has one ink drop per item, so
// it always flees on the last one. The child's dragon has no health and nothing can be lost.
//   intro (face-off) → round (fight strip, an attack moment after every right answer)
//   → flee → the round summary with the trophy.

const MONSTER = 'krake'

/** The dragon that fights: the newest grown one, else the newest. Only grown dragons have flying and attack art. */
export const fighterOf = (dragons: Dragon[]) => [...dragons].reverse().find((d) => d.stage === 'grown') ?? dragons.at(-1)

type Phase = 'intro' | 'fight' | 'won' | 'summary'

export function Arena({ onExit, start = 'intro', demo }: { onExit: () => void; start?: Phase; demo?: Dragon }) {
  const { data, finishItem, finishArena } = useGame()
  const p = data.profile
  const fighter = demo ?? fighterOf(p.dragons)
  const [phase, setPhase] = useState<Phase>(start)
  const [n, setN] = useState(0)
  const [items, setItems] = useState(() => pickArena(data.items, data.progress, Date.now()))
  const [done, setDone] = useState<Round | null>(null)
  const [fight, setFight] = useState<Fight>(() => startFight(items.length))
  // One attack moment at a time; its key restarts the animation.
  const [moment, setMoment] = useState<{ hit: Hit; n: number; last: boolean }>()
  const [blockN, setBlockN] = useState(0)
  const firstWin = useRef(!p.trophies?.includes(MONSTER))
  const name = monsterOf(MONSTER)?.name ?? ''

  // An old bookmark before the first hatch: nothing to fight with yet.
  useEffect(() => {
    if (!fighter) onExit()
  }, [])
  if (!fighter) return null

  if (phase === 'intro') return <Intro fighter={fighter} onGo={() => setPhase('fight')} onExit={onExit} />

  if (phase === 'won') return <Won fighter={fighter} onNext={() => setPhase('summary')} />

  if (phase === 'summary' && done) {
    return (
      <Reward
        score={roundFirstTries(done)}
        total={done.items.length}
        crystals={roundCrystals(done)}
        bonus={done.results.length ? ROUND_BONUS : 0}
        goal={rewardGoal(p)}
        filled={p.goalCrystals}
        of={STEP_COST}
        ready={!!(p.pendingHatch || p.pendingGrowth)}
        perfect={isPerfect(done)}
        trophy={{ name, line: firstWin.current ? T.trophyNew : T.trophyAgain }}
        onHome={onExit}
        onReady={onExit}
        onAgain={() => {
          const next = pickArena(data.items, data.progress, Date.now())
          firstWin.current = false
          setItems(next)
          setFight(startFight(next.length))
          setMoment(undefined)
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
    setFight(f)
    setMoment({ hit: hitOf(r), n: (moment?.n ?? 0) + 1, last: isBeaten(f) })
  }

  return (
    <>
      <RoundPlayer
        key={n}
        items={items}
        onItemDone={onItemDone}
        onWrong={() => {
          setFight((f) => block(f))
          setBlockN((b) => b + 1)
        }}
        onRoundDone={(r) => {
          setDone(r)
          if (!r.results.length) return onExit()
          finishArena(r.results.length === r.items.length ? MONSTER : undefined)
          setPhase(r.results.length === r.items.length ? 'won' : 'summary')
        }}
        onExit={onExit}
        bar={(b) => <FightBar {...b} fighter={fighter} fight={fight} blockN={blockN} />}
      />
      {moment && <Moment key={moment.n} fighter={fighter} hit={moment.hit} last={moment.last} onEnd={() => setMoment(undefined)} />}
    </>
  )
}

/* ---------- The child's dragon, in the right picture for the scene ---------- */

function Fighter({ dragon, mode, class: cls }: { dragon: Dragon; mode: 'fly' | 'attack' | 'stand'; class?: string }) {
  if (dragon.stage === 'grown') {
    if (mode === 'attack') return <Sprite name={`attack-${dragon.kind}`} class={cls} fallback={`fly/${dragon.kind}`} />
    return <FlyPic kind={dragon.kind} class={cls} />
  }
  // A baby or young dragon has no flying art yet: it fights standing, with a CSS lunge.
  return <DragonPic kind={dragon.kind} stage={dragon.stage} pose={mode === 'attack' ? 'happy' : 'idle'} class={cls ? `${cls} fighter-stand` : 'fighter-stand'} />
}

/* ---------- Intro: the face-off ---------- */

function Intro({ fighter, onGo, onExit }: { fighter: Dragon; onGo: () => void; onExit: () => void }) {
  useEffect(() => {
    play('rise')
    const t = window.setTimeout(() => speak([T.arenaRises, T.arenaStory]), 1500)
    return () => clearTimeout(t)
  }, [])
  return (
    <div class="arena-scene grotto" data-scene="intro">
      <div class="arena-ink" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div class="arena-stage" aria-hidden="true">
        <div class="arena-dragon">
          <Fighter dragon={fighter} mode="fly" />
        </div>
        <div class="arena-monster">
          <Sprite name="krake-idle" loop fallback="boss/krake" />
        </div>
      </div>
      <div class="arena-words">
        <h1>
          {T.arenaRises}
          <Speak text={[T.arenaRises, T.arenaStory]} />
        </h1>
        <p>{T.arenaStory}</p>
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

function FightBar({ track, landed, total, fighter, fight, blockN }: BarProps & { fighter: Dragon; fight: Fight; blockN: number }) {
  const left = total - landed
  return (
    <div class="fight-bar">
      <span class="fight-dragon" aria-hidden="true">
        <Fighter dragon={fighter} mode="fly" />
      </span>
      {/* The monster's ink drops; each won gem lands in a slot and knocks one out. */}
      <div class="fight-track" ref={track} role="img" aria-label={T.monsterLeft(left)}>
        {Array.from({ length: total }, (_, i) => (i < landed ? <Gem class={i === landed - 1 ? 'gem-landed' : undefined} /> : <InkDrop />))}
      </div>
      <span class="fight-monster" aria-hidden="true" data-block={fight.last === 'block' ? blockN : undefined}>
        <Sprite name="krake-idle" loop fallback="boss/krake" />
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

function Moment({ fighter, hit, last, onEnd }: { fighter: Dragon; hit: Hit; last: boolean; onEnd: () => void }) {
  useEffect(() => {
    if (hit === 'crit') play('roar', fighter.stage === 'grown' ? 1 : fighter.stage === 'young' ? 1.12 : 1.3)
    const blast = window.setTimeout(() => play('blast'), 380)
    const end = window.setTimeout(onEnd, last ? 1900 : 1650)
    return () => {
      clearTimeout(blast)
      clearTimeout(end)
    }
  }, [])
  return (
    <div class="arena-moment" data-hit={hit} data-last={last ? '' : undefined} aria-hidden="true">
      <div class="moment-veil" />
      <div class="moment-dragon">
        <Fighter dragon={fighter} mode="attack" />
      </div>
      <div class="moment-monster">
        <Sprite name="krake-hit" fallback="boss/krake" />
      </div>
      <svg class="moment-blast" viewBox="0 0 120 60">
        <defs>
          <radialGradient id="blast-core">
            <stop offset="0" stop-color="var(--gold-100)" />
            <stop offset="0.45" stop-color="var(--gold-300)" />
            <stop offset="1" stop-color="var(--tq-300)" stop-opacity="0" />
          </radialGradient>
        </defs>
        <path class="blast-trail" d="M4 30 Q40 18 84 30 Q40 42 4 30z" />
        <circle cx="90" cy="30" r="24" fill="url(#blast-core)" />
        <circle class="blast-ring" cx="90" cy="30" r="13" />
      </svg>
      <div class="moment-impact">
        {BURST.map((i) => (
          <span class="impact-ray" style={{ '--a': `${i * 36}deg` }} />
        ))}
        {hit !== 'small' && BURST.slice(0, 6).map((i) => <span class="impact-splat" style={{ '--a': `${i * 60 + 20}deg` }} />)}
        {hit === 'crit' && (
          <>
            {COINS.map((i) => (
              <span class="impact-coin" style={{ '--a': `${-160 + i * 22}deg`, '--d': `${i * 30}ms` }}>
                {i % 2 ? <GemPic /> : <Coin />}
              </span>
            ))}
            <b class="moment-crit">{T.crit}</b>
          </>
        )}
      </div>
    </div>
  )
}

/* ---------- The monster flees ---------- */

function Won({ fighter, onNext }: { fighter: Dragon; onNext: () => void }) {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    play('flee')
    const say = window.setTimeout(() => speak(T.arenaWonSay), 1200)
    const roar = window.setTimeout(() => play('roar', fighter.stage === 'grown' ? 1 : fighter.stage === 'young' ? 1.12 : 1.3), 2000)
    return () => {
      clearTimeout(say)
      clearTimeout(roar)
    }
  }, [])
  return (
    <div class="arena-scene grotto" data-scene="won">
      <div class="arena-stage" aria-hidden="true">
        <div class="arena-dragon" data-cheer={gone ? '' : undefined}>
          <Fighter dragon={fighter} mode="fly" />
        </div>
        <div class="arena-monster">
          {!gone && <Sprite name="krake-flee" fallback="boss/krake" onEnd={() => setGone(true)} />}
          <span class="flee-cloud">
            <span />
            <span />
            <span />
            <span />
          </span>
        </div>
      </div>
      <div class="arena-words">
        <h1>
          {T.arenaWon}
          <Speak text={[T.arenaWonSay]} />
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

