import { createContext, type ComponentChildren, type JSX, type RefObject } from 'preact'
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { speak } from '../engine/audio.ts'
import { play } from '../engine/sfx.ts'
import type { Attempt } from '../engine/attempt.ts'
import { QUIZ_PENALTY } from '../engine/rewards.ts'
import { answer, chargeLoss, current, isOver, miss, next, startRound, type Result, type Round } from '../engine/round.ts'
import type { Item } from '../engine/types.ts'
import { isSentence } from '../engine/words.ts'
import { GENTLE, PRAISE, pick, T } from '../strings.ts'
import { Gem, GemPic, IconClose, IconLight } from '../ui/art.tsx'
import { Speak } from '../ui/Speak.tsx'
import { BigSmall } from './ex/BigSmall.tsx'
import { LautChoice, ShortLong } from './ex/Choice.tsx'
import { Pearls } from './ex/Pearls.tsx'
import { Read } from './ex/Read.tsx'
import { Satzfalle } from './ex/Satzfalle.tsx'
import { Sentence } from './ex/Sentence.tsx'
import { Typed } from './ex/Typed.tsx'

// One round of an exercise. The frame (the gem track and the gem that flies into it) stays
// for the whole round; each item mounts its own view, so modes can mix in one round.
// A right answer flings a gem from the answer up into its slot in the track; the slot fills
// when it lands. (The hoard pile left the game screens to give the task the room.)
// A wrong tap in a quiz costs crystals (Part 21): the loss moment plays at the tapped button
// (a coral "−2" rises, the crystals tumble away, a sound, the narrator says it), and the hint
// pane leads with the same line. Nothing taken (an empty goal): the line without a number.

/** The last loss, while its hint pane shows: what was taken (0 = nothing left to take). */
const LossCtx = createContext<number | null>(null)

/** The loss moment at the button: where it starts, what was taken, a key to replay it. */
interface Burst {
  x: number
  y: number
  w: number
  taken: number
  key: number
}

const BURST_MS = 2100
/** About the loss chip's height (2.4rem type, padding, outline): it rises this far above its anchor. */
const CHIP_H = 56

/** What an item view gets from the round. */
export interface Play {
  item: Item
  attempt: Attempt
  /** Check an answer (typed word, chosen option or encoded coloring). Returns the new attempt. */
  submit: (given: string) => Attempt
  next: () => void
  /** A wrong decision before the typing (Austernbank): a wrong try without an answer. */
  miss: () => void
  /** Put this on the answer element: the gem starts its flight there. */
  anchor: (el: HTMLElement | null) => void
}

function viewFor(item: Item): (p: Play) => JSX.Element {
  switch (item.type) {
    case 'laute':
      return isSentence(item) ? Sentence : LautChoice
    case 'kurzlang':
      return ShortLong
    case 'umlaut':
      return Pearls
    case 'lesen':
      return Read
    case 'gross':
      return BigSmall
    case 'satz':
      return Satzfalle
    // Arena: Fehlerzauber and Zauberspruch are typed (their spell is drawn in Typed).
    default:
      return Typed
  }
}

/** What a custom progress bar gets (the Arena's fight strip): its slots must be the children of `track`. */
export interface BarProps {
  track: RefObject<HTMLDivElement | null>
  /** Gems landed in their slots so far. */
  landed: number
  total: number
}

interface Props {
  items: Item[]
  onItemDone: (r: Result) => void
  onRoundDone: (r: Round) => void
  onExit: () => void
  /** Replaces the gem track (Arena, Part 18). The close button stays. */
  bar?: (p: BarProps) => JSX.Element
  /** A wrong try (not "almost"): the Arena's monster blocks. */
  onWrong?: () => void
  /** A wrong tap in a quiz: take crystals, return how many were really taken (Part 21). */
  onLoss?: (n: number) => number
}

export function RoundPlayer({ items, onItemDone, onRoundDone, onExit, bar, onWrong, onLoss }: Props) {
  const [round, setRound] = useState(() => startRound(items))
  const [flight, setFlight] = useState<string | null>(null)
  const [landed, setLanded] = useState(0)
  const [loss, setLoss] = useState<number | null>(null)
  const [burst, setBurst] = useState<Burst | null>(null)
  const anchorEl = useRef<HTMLElement | null>(null)
  const anchor = useRef((el: HTMLElement | null) => void (anchorEl.current = el)).current
  const trackRef = useRef<HTMLDivElement>(null)
  /** The button the child tapped last: the loss moment starts there. */
  const tapped = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!burst) return
    const t = window.setTimeout(() => setBurst(null), BURST_MS)
    return () => clearTimeout(t)
  }, [burst?.key])

  const goNext = () => {
    const r = next(round)
    setLoss(null)
    if (isOver(r)) return onRoundDone(r)
    setRound(r)
  }

  /** Take the crystals for a wrong tap and play the loss moment. Returns what was taken. */
  const charge = () => {
    const taken = onLoss ? onLoss(QUIZ_PENALTY) : 0
    const el = tapped.current ?? anchorEl.current
    const at = el?.getBoundingClientRect()
    if (at) {
      // Above the button, kept clear of the screen's edges. A word in a sentence (Satzfalle) gets
      // it a line higher, so the sentence stays readable; a wide button (Fertig) gets it on itself,
      // so it never sits on another option.
      const x = Math.min(innerWidth - 90, Math.max(90, at.left + at.width / 2))
      const inText = !!el?.closest('p')
      const y = at.width > innerWidth * 0.6 ? at.top + at.height / 2 + CHIP_H * 0.65 : inText ? at.top - 26 : at.top
      setBurst((b) => ({ x, y, w: at.width, taken, key: (b?.key ?? 0) + 1 }))
    }
    setLoss(taken)
    play(taken ? 'lose' : 'hint')
    speak(T.loss(taken))
    return taken
  }

  // Hardware Enter moves on after a right answer.
  const goNextRef = useRef(goNext)
  goNextRef.current = goNext
  const right = round.attempt.done
  useLayoutEffect(() => {
    if (!right) return
    const on = (e: KeyboardEvent) => e.key === 'Enter' && (e.preventDefault(), goNextRef.current())
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [right])

  const flyGem = () => {
    const from = anchorEl.current?.getBoundingClientRect()
    const slot = trackRef.current?.children[landed]?.getBoundingClientRect()
    if (!from || !slot) {
      play('gem')
      return setLanded((g) => g + 1)
    }
    const sx = from.left + from.width / 2 - 22
    const sy = from.top + from.height / 2 - 22
    const ex = slot.left + slot.width / 2 - 22
    const ey = slot.top + slot.height / 2 - 22
    // Arc up and over into the slot: a gem has weight.
    setFlight(`path("M${sx} ${sy} Q${(sx + ex) / 2} ${Math.max(0, Math.min(sy, ey) - 120)} ${ex} ${ey}")`)
    window.setTimeout(() => {
      play('gem')
      setFlight(null)
      setLanded((g) => g + 1)
    }, 900)
  }

  const item = current(round)
  if (!item) {
    return (
      <div class="ex grotto">
        <p class="ex-empty">{T.empty}</p>
        <button type="button" class="btn-gold" onClick={onExit}>
          {T.home}
        </button>
      </div>
    )
  }

  const submit = (given: string) => {
    const res = answer(round, given)
    setRound(res.charged ? chargeLoss(res.round, charge()) : res.round)
    if (!res.charged) setLoss(null)
    if (res.round.attempt.wrongs > round.attempt.wrongs) onWrong?.()
    if (res.finished) {
      onItemDone(res.finished)
      flyGem()
    }
    return res.round.attempt
  }

  const done = round.results.length
  const View = viewFor(item)

  return (
    <div
      class="ex grotto"
      data-ex={item.type}
      data-arena={bar ? '' : undefined}
      onClickCapture={(e) => void (tapped.current = (e.target as Element).closest('button'))}
    >
      <div class="ex-bar">
        <button type="button" class="btn-round" aria-label={T.exit} onClick={onExit}>
          <IconClose />
        </button>
        {bar ? (
          bar({ track: trackRef, landed, total: round.items.length })
        ) : (
          <div class="gem-track" ref={trackRef} aria-label={T.progress(done, round.items.length)}>
            {round.items.map((_, i) => (
              <Gem filled={i < landed} class={i === landed - 1 ? 'gem-landed' : undefined} />
            ))}
          </div>
        )}
      </div>

      <LossCtx.Provider value={loss}>
        <View
          key={round.index}
          item={item}
          attempt={round.attempt}
          submit={submit}
          next={goNext}
          miss={() => {
            const taken = charge()
            setRound((r) => chargeLoss(miss(r), taken))
          }}
          anchor={anchor}
        />
      </LossCtx.Provider>

      {flight && (
        <span class="flying-gem" style={{ '--gem-path': flight, left: 0, top: 0 }}>
          <GemPic />
        </span>
      )}
      {/* Its key restarts the moment on every wrong tap. */}
      {burst && <LossBurst {...burst} />}
    </div>
  )
}

/**
 * The loss moment at the tapped button: a coral "−2" rises above it and holds, and the taken
 * crystals jump out and tumble down off the screen, gone. Nothing taken: no moment (the hint
 * pane still says it). Reduced motion: the number stands still, no crystals fly.
 */
function LossBurst({ x, y, w, taken }: Burst) {
  if (!taken) return null
  const fall = innerHeight + 80
  return (
    <div class="loss-burst" aria-hidden="true">
      {Array.from({ length: taken }, (_, i) => {
        // Out of the button, up and off to its side (clear of the number), then down past the
        // screen's edge. Drawn first, so they pass behind the number and never hide it.
        const side = i % 2 ? 1 : -1
        const dx = side * Math.min(170, Math.max(120, w * 0.42))
        const sx = x - 22
        const sy = y - 2
        return (
          <span
            class="losing-gem"
            style={{
              '--loss-path': `path("M${sx} ${sy} Q${sx + dx * 0.55} ${sy - 170} ${sx + dx} ${fall}")`,
              '--spin': `${side * 220}deg`,
              animationDelay: `${60 + i * 110}ms`,
            }}
          >
            <GemPic />
          </span>
        )
      })}
      <span class="loss-chip" style={{ left: `${x}px`, top: `${y}px` }}>
        <GemPic />−{taken}
      </span>
    </div>
  )
}

/** Feedback pane: gold for right, coral for almost and hints. After a wrong tap in a quiz the
 *  coral pane leads with what it cost (Part 21), read aloud with the rest. */
export function Feedback({ tone, say, children }: { tone: 'right' | 'almost'; say?: string[]; children: ComponentChildren }) {
  const loss = useContext(LossCtx)
  const lost = tone === 'almost' && loss !== null ? T.loss(loss) : undefined
  const spoken = lost ? [lost, ...(say ?? [])] : say
  return (
    <div class="plaque feedback" data-tone={tone} role="status">
      {tone === 'right' ? <GemPic /> : <IconLight />}
      <span class="feedback-text">
        {lost && (
          <span class="feedback-lead feedback-loss">
            <GemPic class="loss-gem" />
            {lost}
          </span>
        )}
        {children}
      </span>
      {spoken && <Speak text={spoken} />}
    </div>
  )
}

/** Right answer: a praise line, in turn, picked once when the pane appears. */
export function RightFeedback({ line: own }: { line?: string } = {}) {
  const [line] = useState(() => own ?? pick(PRAISE))
  useEffect(() => play('right'), [])
  return <Feedback tone="right">{line}</Feedback>
}

/** First hint after a wrong try: a warm line first, then the help. Both are read aloud. */
export function HintFeedback({ say, children }: { say?: string[]; children: ComponentChildren }) {
  // After a wrong tap in a quiz the loss line leads instead, and the loss moment has its own sound.
  const charged = useContext(LossCtx) !== null
  const [lead] = useState(() => pick(GENTLE))
  useEffect(() => void (charged || play('hint')), [])
  if (charged) return <Feedback tone="almost" say={say}>{children}</Feedback>
  return (
    <Feedback tone="almost" say={say && [lead, ...say]}>
      <span class="feedback-lead">{lead}</span> {children}
    </Feedback>
  )
}

/** The gold Weiter button after a right answer. */
export const NextButton = ({ onClick }: { onClick: () => void }) => (
  <button type="button" class="btn-gold kb-done" onClick={onClick}>
    {T.next}
  </button>
)
