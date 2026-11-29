import type { ComponentChildren, JSX, RefObject } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { play } from '../engine/sfx.ts'
import type { Attempt } from '../engine/attempt.ts'
import { answer, current, isOver, miss, next, startRound, type Result, type Round } from '../engine/round.ts'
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
}

export function RoundPlayer({ items, onItemDone, onRoundDone, onExit, bar, onWrong }: Props) {
  const [round, setRound] = useState(() => startRound(items))
  const [flight, setFlight] = useState<string | null>(null)
  const [landed, setLanded] = useState(0)
  const anchorEl = useRef<HTMLElement | null>(null)
  const anchor = useRef((el: HTMLElement | null) => void (anchorEl.current = el)).current
  const trackRef = useRef<HTMLDivElement>(null)

  const goNext = () => {
    const r = next(round)
    if (isOver(r)) return onRoundDone(r)
    setRound(r)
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
    setRound(res.round)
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
    <div class="ex grotto" data-ex={item.type} data-arena={bar ? '' : undefined}>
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

      <View
        key={round.index}
        item={item}
        attempt={round.attempt}
        submit={submit}
        next={goNext}
        miss={() => setRound((r) => miss(r))}
        anchor={anchor}
      />

      {flight && (
        <span class="flying-gem" style={{ '--gem-path': flight, left: 0, top: 0 }}>
          <GemPic />
        </span>
      )}
    </div>
  )
}

/** Feedback pane: gold for right, coral for almost and hints. */
export function Feedback({ tone, say, children }: { tone: 'right' | 'almost'; say?: string[]; children: ComponentChildren }) {
  return (
    <div class="plaque feedback" data-tone={tone} role="status">
      {tone === 'right' ? <GemPic /> : <IconLight />}
      <span class="feedback-text">{children}</span>
      {say && <Speak text={say} />}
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
  const [lead] = useState(() => pick(GENTLE))
  useEffect(() => play('hint'), [])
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
