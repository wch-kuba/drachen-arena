import { useEffect, useRef, useState } from 'preact/hooks'
import { askOf, askParts, kindLineOf, ruleOf } from '../../content/speech.ts'
import { speak } from '../../engine/audio.ts'
import { play } from '../../engine/sfx.ts'
import { T } from '../../strings.ts'
import { Speak } from '../../ui/Speak.tsx'
import { Feedback, HintFeedback, NextButton, type Play } from '../Exercise.tsx'

// Walbucht (Part 16): groß oder klein? The word stands on the plaque with its first letter as an
// empty tile. The two options carry that letter, tall and small. A right choice sends the letter
// arcing into the tile, which turns gold, and the feedback names the word kind and reads it
// ("Hund ist ein Nomen. Nomen schreibt man groß."). A wrong choice is a wrong try with the
// article test as the hint; with two options the other one is then pointed out.

const FLY_MS = 700

export function BigSmall(p: Play) {
  const { item, attempt: a, submit, next, anchor } = p
  const options = [T.gross, T.klein]
  const [wrong, setWrong] = useState<string>()
  const [nudge, setNudge] = useState(0)
  const [flight, setFlight] = useState<{ path: string; letter: string }>()
  const [landed, setLanded] = useState(false)
  const tileEl = useRef<HTMLElement | null>(null)
  const glyphEls = useRef<Record<string, HTMLElement | null>>({})

  const word = [...item.prompt]
  const first = word[0]
  const letter = (opt: string) => (opt === T.gross ? first.toUpperCase() : first.toLowerCase())
  const line = kindLineOf(item)

  // The word is heard right away; the speaker on the plaque replays it.
  useEffect(() => {
    speak(item.prompt)
  }, [])

  const choose = (opt: string) => {
    if (a.done || opt === wrong) return
    // Measure before submit: the right answer re-renders the buttons.
    const from = glyphEls.current[opt]?.getBoundingClientRect()
    const to = tileEl.current?.getBoundingClientRect()
    if (!submit(opt).done) {
      setWrong(opt)
      setNudge((n) => n + 1)
      return
    }
    play('right')
    const land = () => {
      setFlight(undefined)
      setLanded(true)
      speak(line)
    }
    if (!from || !to || matchMedia('(prefers-reduced-motion: reduce)').matches) return land()
    // Centre to centre; the flying letter is anchored on its middle.
    const sx = from.left + from.width / 2
    const sy = from.top + from.height / 2
    const ex = to.left + to.width / 2
    const ey = to.top + to.height / 2
    setFlight({
      letter: letter(opt),
      path: `path("M${sx} ${sy} Q${(sx + ex) / 2} ${Math.min(sy, ey) - 110} ${ex} ${ey}")`,
    })
    window.setTimeout(land, FLY_MS)
  }

  const other = options.find((o) => o !== wrong)
  let feedback = null
  if (a.done && landed)
    feedback = (
      <Feedback tone="right" say={[line]}>
        <b>{item.prompt}</b> {line.slice(item.prompt.length + 1)}
      </Feedback>
    )
  else if (wrong && !a.done)
    feedback = (
      <HintFeedback say={[T.hintRule(ruleOf(item))]}>
        {T.hintRule(ruleOf(item))}
      </HintFeedback>
    )

  return (
    <>
      <div class="ex-left">
        <div class="plaque ex-card">
          <div class="ex-ask">
            <Speak text={askParts(item)} />
            {askOf(item)}
          </div>
          <p class="ex-word bigsmall-word" key={nudge} data-nudge={nudge ? '' : undefined} style={{ '--len': word.length }}>
            <span
              class="bigsmall-tile"
              ref={(el) => {
                tileEl.current = el
                anchor(el)
              }}
              data-state={landed ? 'set' : undefined}
            >
              {landed ? first : ' '}
            </span>
            {word.slice(1).join('')}
          </p>
          {landed && item.kind && <p class="bigsmall-kind">{item.kind}</p>}
        </div>
        {feedback && <div key={`${nudge}-${landed}`}>{feedback}</div>}
      </div>

      <div class="ex-right">
        <div class="marks bigsmall-options">
          {options.map((opt) => (
            <button
              type="button"
              class="mark-btn bigsmall-btn"
              data-size={opt === T.gross ? 'big' : 'small'}
              data-wrong={wrong === opt ? '' : undefined}
              data-last={wrong && !a.done && opt === other ? '' : undefined}
              data-chosen={a.done && item.answer === opt ? '' : undefined}
              disabled={wrong === opt || (a.done && item.answer !== opt)}
              onClick={() => choose(opt)}
            >
              <span
                class="bigsmall-glyph"
                ref={(el) => void (glyphEls.current[opt] = el)}
                data-gone={flight && item.answer === opt ? '' : undefined}
              >
                {letter(opt)}
              </span>
              {opt}
            </button>
          ))}
        </div>
        {a.done && <NextButton onClick={next} />}
      </div>

      {flight && (
        <span class="bigsmall-flying" style={{ '--letter-path': flight.path }}>
          {flight.letter}
        </span>
      )}
    </>
  )
}
