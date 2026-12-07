import { useState } from 'preact/hooks'
import { askOf } from '../../content/speech.ts'
import { play } from '../../engine/sfx.ts'
import { bare, sentenceWords } from '../../engine/words.ts'
import { T } from '../../strings.ts'
import { Speak } from '../../ui/Speak.tsx'
import { HintFeedback, type Play } from '../Exercise.tsx'
import { Typed } from './Typed.tsx'

// Satzfalle (Arena, Part 18): the monster hid one misspelled word in a short sentence. First the
// child taps it; then types it right (the typed step, with the sentence on the plaque). A wrong
// tap counts as a wrong try (crystals, box), costs crystals (Part 21) and gets a hint; after two the right
// word gets a gold ring. The sentence is not read aloud: hearing it would point at the word.

const FOUND_MS = 700

export function Satzfalle(p: Play) {
  const { item, miss } = p
  const words = sentenceWords(item)
  const [found, setFound] = useState(false)
  const [typing, setTyping] = useState(false)
  const [wrong, setWrong] = useState<number[]>([])

  if (typing) return <Typed {...p} />

  const tap = (i: number) => {
    if (found || wrong.includes(i)) return
    if (i !== item.at) {
      setWrong([...wrong, i])
      miss()
      return
    }
    setFound(true)
    play('right')
    window.setTimeout(() => setTyping(true), FOUND_MS)
  }

  const ask = askOf(item)
  return (
    <>
      <div class="ex-left">
        <div class="plaque ex-card">
          <div class="ex-ask">
            <Speak text={[ask]} />
            {ask}
          </div>
          <p class="trap-line trap-find" lang="de">
            {words.map((t, i) => {
              const w = bare(t)
              return (
                <>
                  <button
                    type="button"
                    class="trap-word"
                    data-wrong={wrong.includes(i) ? '' : undefined}
                    data-found={found && i === item.at ? '' : undefined}
                    data-last={!found && wrong.length >= 2 && i === item.at ? '' : undefined}
                    disabled={wrong.includes(i)}
                    onClick={() => tap(i)}
                  >
                    {w}
                  </button>
                  {t.length > w.length && <span class="trap-punct">{t.slice(w.length)}</span>}{' '}
                </>
              )
            })}
          </p>
        </div>
        {wrong.length > 0 && !found && (
          <div key={wrong.length}>
            <HintFeedback say={[T.trapKeep]}>{wrong.length >= 2 ? T.trapRing : T.trapKeep}</HintFeedback>
          </div>
        )}
      </div>
      <div class="ex-right" ref={p.anchor} />
    </>
  )
}
